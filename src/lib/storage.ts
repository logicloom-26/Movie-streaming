import { MediaItem, WatchHistoryItem } from '@/types';
import { getCurrentUser } from './auth';

function getActiveStorageKeys() {
  const user = getCurrentUser();
  if (user) {
    return {
      watchlistKey: `streamverse_watchlist_${user.id}`,
      historyKey: `streamverse_history_${user.id}`,
      isUser: true,
      userId: user.id,
    };
  }
  return {
    watchlistKey: 'streamverse_watchlist_guest',
    historyKey: 'streamverse_history_guest',
    isUser: false,
    userId: 'guest',
  };
}

function safeParse<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// Background sync from MongoDB - MongoDB is the single source of truth for accounts
export async function syncFromMongo(): Promise<void> {
  const user = getCurrentUser();
  if (!user || typeof window === 'undefined') return;

  try {
    const [histRes, watchRes] = await Promise.all([
      fetch(`/api/user/history?userId=${encodeURIComponent(user.id)}`),
      fetch(`/api/user/watchlist?userId=${encodeURIComponent(user.id)}`),
    ]);

    if (histRes.ok) {
      const histData = await histRes.json();
      if (histData.success && Array.isArray(histData.history)) {
        // Accurately reflect MongoDB state (even if 0 items)
        localStorage.setItem(`streamverse_history_${user.id}`, JSON.stringify(histData.history));
        window.dispatchEvent(new Event('history_updated'));
      }
    }

    if (watchRes.ok) {
      const watchData = await watchRes.json();
      if (watchData.success && Array.isArray(watchData.watchlist)) {
        localStorage.setItem(`streamverse_watchlist_${user.id}`, JSON.stringify(watchData.watchlist));
        window.dispatchEvent(new Event('watchlist_updated'));
      }
    }
  } catch (err) {
    console.warn('MongoDB background sync notice:', err);
  }
}

export function getWatchlist(): MediaItem[] {
  if (typeof window === 'undefined') return [];
  const { watchlistKey } = getActiveStorageKeys();
  return safeParse<MediaItem[]>(watchlistKey, []);
}

export function addToWatchlist(item: MediaItem): void {
  if (typeof window === 'undefined') return;
  const user = getCurrentUser();
  const { watchlistKey } = getActiveStorageKeys();
  const list = getWatchlist();

  if (!list.some(i => i.id === item.id)) {
    list.unshift(item);
    localStorage.setItem(watchlistKey, JSON.stringify(list));
    window.dispatchEvent(new Event('watchlist_updated'));

    // Sync to MongoDB
    if (user) {
      fetch('/api/user/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, media: item }),
      }).catch(() => {});
    }
  }
}

export function removeFromWatchlist(id: string | number): void {
  if (typeof window === 'undefined') return;
  const user = getCurrentUser();
  const { watchlistKey } = getActiveStorageKeys();
  const list = getWatchlist().filter(i => i.id !== id);
  localStorage.setItem(watchlistKey, JSON.stringify(list));
  window.dispatchEvent(new Event('watchlist_updated'));

  // Sync delete to MongoDB
  if (user) {
    fetch(`/api/user/watchlist?userId=${encodeURIComponent(user.id)}&mediaId=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }).catch(() => {});
  }
}

export function isInWatchlist(id: string | number): boolean {
  if (typeof window === 'undefined') return false;
  return getWatchlist().some(i => i.id === id);
}

export function getWatchHistory(): WatchHistoryItem[] {
  if (typeof window === 'undefined') return [];
  const user = getCurrentUser();
  if (!user) return []; // Continue watching is strictly for signed-in accounts

  const { historyKey } = getActiveStorageKeys();
  return safeParse<WatchHistoryItem[]>(historyKey, []);
}

export function getMediaProgress(mediaId: string | number): WatchHistoryItem | undefined {
  const history = getWatchHistory();
  return history.find(h => String(h.id) === String(mediaId));
}

export function saveWatchProgress(
  media: MediaItem,
  progressSeconds: number,
  durationSeconds: number,
  season = 1,
  episode = 1
): void {
  if (typeof window === 'undefined' || !durationSeconds || durationSeconds <= 0) return;
  const user = getCurrentUser();
  if (!user) return; // Only track watch progress for logged-in accounts
  const { historyKey } = getActiveStorageKeys();

  const history = getWatchHistory().filter(h => String(h.id) !== String(media.id));
  const newEntry: WatchHistoryItem = {
    id: media.id,
    media,
    season,
    episode,
    progressSeconds: Math.floor(Math.max(0, progressSeconds)),
    durationSeconds: Math.floor(durationSeconds),
    updatedAt: Date.now(),
  };

  history.unshift(newEntry);
  // Keep max 30 items
  localStorage.setItem(historyKey, JSON.stringify(history.slice(0, 30)));
  window.dispatchEvent(new Event('history_updated'));

  // Sync progress to MongoDB
  fetch('/api/user/history', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: user.id,
      media,
      progressSeconds,
      durationSeconds,
      season,
      episode,
    }),
  }).catch(() => {});
}

export function removeFromWatchHistory(id: string | number): void {
  if (typeof window === 'undefined') return;
  const user = getCurrentUser();
  if (!user) return;

  const { historyKey } = getActiveStorageKeys();
  const history = getWatchHistory().filter(h => String(h.id) !== String(id));
  localStorage.setItem(historyKey, JSON.stringify(history));
  window.dispatchEvent(new Event('history_updated'));

  // Sync remove to MongoDB
  fetch(`/api/user/history?userId=${encodeURIComponent(user.id)}&mediaId=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  }).catch(() => {});
}

export function clearWatchHistory(): void {
  if (typeof window === 'undefined') return;
  const user = getCurrentUser();
  if (!user) return;

  const { historyKey } = getActiveStorageKeys();
  localStorage.removeItem(historyKey);
  window.dispatchEvent(new Event('history_updated'));

  // Sync clear to MongoDB
  fetch(`/api/user/history?userId=${encodeURIComponent(user.id)}&clearAll=true`, {
    method: 'DELETE',
  }).catch(() => {});
}

// Auto-trigger storage listeners and MongoDB sync when auth changes
if (typeof window !== 'undefined') {
  // Purge legacy guest history keys so they never contaminate new accounts
  try {
    localStorage.removeItem('streamverse_history_guest');
    localStorage.removeItem('streamverse_history');
  } catch {}

  window.addEventListener('auth_state_changed', () => {
    window.dispatchEvent(new Event('history_updated'));
    window.dispatchEvent(new Event('watchlist_updated'));
    syncFromMongo();
  });

  // Initial sync if user already logged in
  if (getCurrentUser()) {
    syncFromMongo();
  }
}
