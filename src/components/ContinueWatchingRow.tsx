'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, History, X, User as UserIcon, Sparkles } from 'lucide-react';
import { WatchHistoryItem, User } from '@/types';
import { getWatchHistory, removeFromWatchHistory } from '@/lib/storage';
import { getCurrentUser } from '@/lib/auth';
import AuthModal from './AuthModal';

export default function ContinueWatchingRow() {
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const loadData = () => {
    const rawHistory = getWatchHistory();
    // Auto-heal any legacy mismatched backdrop for Jawan
    let modified = false;
    const healed = rawHistory.map(item => {
      if (
        item.media &&
        (String(item.media.id) === 'movie-872906' || item.media.title?.toLowerCase() === 'jawan')
      ) {
        if (
          item.media.backdrop_path?.includes('8b8R8l88Qje9dn9OE8PY05Nxl1X') ||
          !item.media.backdrop_path?.includes('jawan')
        ) {
          item.media.backdrop_path = '/posters/jawan-backdrop.jpg';
          item.media.poster_path = '/posters/jawan.jpg';
          modified = true;
        }
      }
      return item;
    });

    if (modified && typeof window !== 'undefined') {
      const activeUser = getCurrentUser();
      const storageKey = activeUser
        ? `streamverse_history_${activeUser.id}`
        : 'streamverse_history_guest';
      try {
        localStorage.setItem(storageKey, JSON.stringify(healed));
      } catch {}
    }

    setHistory(healed);
    setUser(getCurrentUser());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('history_updated', loadData);
    window.addEventListener('auth_state_changed', loadData);
    return () => {
      window.removeEventListener('history_updated', loadData);
      window.removeEventListener('auth_state_changed', loadData);
    };
  }, []);

  // Only show Continue Watching for signed-in users
  if (!user || history.length === 0) return null;

  const handleRemove = (e: React.MouseEvent, id: string | number) => {
    e.preventDefault();
    e.stopPropagation();
    removeFromWatchHistory(id);
  };

  return (
    <>
      <section id="continue-watching" className="my-8 px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-red-600/15 border border-red-500/20 text-red-500">
              <History className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                  Continue Watching
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-red-600/20 border border-red-500/30 text-[11px] font-bold text-red-400">
                  {history.length}
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                {user ? (
                  <span>
                    Welcome back, <strong className="text-white">{user.name}</strong>! Resuming your synced watch history.
                  </span>
                ) : (
                  <span>
                    Saved locally on this device.
                  </span>
                )}
              </p>
            </div>
          </div>

          {!user && (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Sign In to Sync</span>
            </button>
          )}
        </div>

        <div className="flex items-start gap-4 overflow-x-auto hide-scrollbar py-2">
          {history.map(item => {
            const progressPercent = Math.min(
              Math.max((item.progressSeconds / (item.durationSeconds || 1)) * 100, 4),
              100
            );
            const remainingMins = Math.max(
              1,
              Math.round((item.durationSeconds - item.progressSeconds) / 60)
            );
            const resumeUrl = `/watch/${item.media.type}/${item.media.id}?ep=${item.episode || 1}`;

            return (
              <div
                key={item.id}
                className="flex-shrink-0 w-64 sm:w-72 rounded-2xl overflow-hidden bg-neutral-900 border border-white/10 group shadow-xl hover:border-red-500/40 transition-all duration-300 relative"
              >
                {/* Remove button */}
                <button
                  onClick={e => handleRemove(e, item.id)}
                  title="Remove from Continue Watching"
                  className="absolute top-2.5 right-2.5 z-20 p-1.5 rounded-full bg-black/70 hover:bg-red-600 text-neutral-300 hover:text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                <Link href={resumeUrl} className="block relative aspect-video bg-neutral-950 overflow-hidden">
                  <img
                    src={
                      String(item.media.id) === 'movie-872906' || item.media.title?.toLowerCase() === 'jawan'
                        ? '/posters/jawan-backdrop.jpg'
                        : (item.media.backdrop_path || item.media.poster_path)
                    }
                    alt={item.media.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent group-hover:from-black/60 transition-colors flex items-center justify-center">
                    <div className="w-11 h-11 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xl shadow-red-600/40 group-hover:scale-110 transition-transform">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                  </div>

                  {/* Progress Bar at bottom of thumbnail */}
                  <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-neutral-800">
                    <div
                      className="h-full bg-red-600 transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </Link>

                <div className="p-3.5">
                  <Link href={resumeUrl} className="block">
                    <h4 className="text-sm font-bold text-white truncate group-hover:text-red-400 transition-colors">
                      {item.media.title}
                    </h4>
                  </Link>
                  <div className="flex items-center justify-between text-xs text-neutral-400 mt-1.5">
                    <span className="truncate max-w-[140px]">
                      {item.media.type !== 'movie'
                        ? `S${item.season || 1} • Ep ${item.episode || 1}`
                        : 'Movie'}
                    </span>
                    <span className="font-semibold text-neutral-300">
                      {remainingMins}m left ({Math.round(progressPercent)}%)
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode="signin"
      />
    </>
  );
}
