import { MediaItem, WatchHistoryItem } from '@/types';
import { getCurrentUser } from './auth';
import { CURATED_CATALOG } from './api';

export function healMediaItem(media: MediaItem): MediaItem {
  if (!media) return media;
  const match = CURATED_CATALOG.find(
    c =>
      String(c.id) === String(media.id) ||
      (c.tmdb_id && media.tmdb_id && Number(c.tmdb_id) === Number(media.tmdb_id)) ||
      (c.title && media.title && c.title.toLowerCase().trim() === media.title.toLowerCase().trim())
  );
  if (match) {
    return {
      ...media,
      title: match.title,
      poster_path: match.poster_path,
      backdrop_path: match.backdrop_path,
      type: match.type || media.type,
      quality: match.quality || media.quality,
      vote_average: match.vote_average || media.vote_average,
    };
  }
  return media;
}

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
  const raw = safeParse<MediaItem[]>(watchlistKey, []);
  let modified = false;
  const healed = raw.map(item => {
    const fresh = healMediaItem(item);
    if (
      fresh.backdrop_path !== item.backdrop_path ||
      fresh.poster_path !== item.poster_path ||
      fresh.title !== item.title
    ) {
      modified = true;
      return fresh;
    }
    return item;
  });
  if (modified) {
    try {
      localStorage.setItem(watchlistKey, JSON.stringify(healed));
    } catch {}
  }
  return healed;
}

export function addToWatchlist(item: MediaItem): void {
  if (typeof window === 'undefined') return;
  const user = getCurrentUser();
  const { watchlistKey } = getActiveStorageKeys();
  const list = getWatchlist();
  const healed = healMediaItem(item);

  if (!list.some(i => String(i.id) === String(healed.id))) {
    list.unshift(healed);
    localStorage.setItem(watchlistKey, JSON.stringify(list));
    window.dispatchEvent(new Event('watchlist_updated'));

    // Sync to MongoDB
    if (user) {
      fetch('/api/user/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, media: healed }),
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
  const rawList = safeParse<WatchHistoryItem[]>(historyKey, []);
  let modified = false;

  const healedList = rawList.map(item => {
    if (item && item.media) {
      const freshMedia = healMediaItem(item.media);
      if (
        freshMedia.backdrop_path !== item.media.backdrop_path ||
        freshMedia.poster_path !== item.media.poster_path ||
        freshMedia.title !== item.media.title
      ) {
        modified = true;
        return {
          ...item,
          media: freshMedia,
        };
      }
    }
    return item;
  });

  if (modified) {
    try {
      localStorage.setItem(historyKey, JSON.stringify(healedList));
    } catch {}
  }

  return healedList;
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

  const healedMedia = healMediaItem(media);

  const history = getWatchHistory().filter(h => String(h.id) !== String(healedMedia.id));
  const newEntry: WatchHistoryItem = {
    id: healedMedia.id,
    media: healedMedia,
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
      media: healedMedia,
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
