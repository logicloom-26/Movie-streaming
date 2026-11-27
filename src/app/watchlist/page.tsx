'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bookmark, History, Trash2, Play, Sparkles, X, User as UserIcon } from 'lucide-react';
import { MediaItem, WatchHistoryItem, User } from '@/types';
import {
  getWatchlist,
  removeFromWatchlist,
  getWatchHistory,
  removeFromWatchHistory,
  clearWatchHistory,
} from '@/lib/storage';
import { getCurrentUser } from '@/lib/auth';
import MediaCard from '@/components/MediaCard';
import AuthModal from '@/components/AuthModal';

export default function WatchlistPage() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'continue' | 'watchlist'>('watchlist');
  const [watchlistItems, setWatchlistItems] = useState<MediaItem[]>([]);
  const [historyItems, setHistoryItems] = useState<WatchHistoryItem[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const loadData = () => {
    const curUser = getCurrentUser();
    setUser(curUser);
    setWatchlistItems(getWatchlist());
    setHistoryItems(getWatchHistory());
    if (curUser && getWatchHistory().length > 0) {
      setActiveTab('continue');
    }
  };

  useEffect(() => {
    loadData();
    window.addEventListener('watchlist_updated', loadData);
    window.addEventListener('history_updated', loadData);
    window.addEventListener('auth_state_changed', loadData);
    return () => {
      window.removeEventListener('watchlist_updated', loadData);
      window.removeEventListener('history_updated', loadData);
      window.removeEventListener('auth_state_changed', loadData);
    };
  }, []);

  const handleClearWatchlist = () => {
    if (confirm('Clear your entire watchlist?')) {
      watchlistItems.forEach(i => removeFromWatchlist(i.id));
      loadData();
    }
  };

  const handleClearHistory = () => {
    if (confirm('Clear your entire continue watching history?')) {
      clearWatchHistory();
      loadData();
    }
  };

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
              <span>My Library</span>
              {user && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-red-600/20 text-red-400 border border-red-500/30">
                  {user.name}
                </span>
              )}
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              {user
                ? `Synced to ${user.email} • Manage your in-progress titles and bookmarks`
                : 'Guest session • Sign in to save and sync your watch progress across all devices'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!user && (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all hover:scale-105 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Sign In to Sync</span>
              </button>
            )}

            {activeTab === 'continue' && historyItems.length > 0 && (
              <button
                onClick={handleClearHistory}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-red-950/40 border border-white/10 hover:border-red-500/30 text-xs text-neutral-400 hover:text-red-400 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear History</span>
              </button>
            )}

            {activeTab === 'watchlist' && watchlistItems.length > 0 && (
              <button
                onClick={handleClearWatchlist}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-red-950/40 border border-white/10 hover:border-red-500/30 text-xs text-neutral-400 hover:text-red-400 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear List</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 p-1.5 bg-neutral-900 border border-white/10 rounded-2xl w-fit">
          <button
            onClick={() => setActiveTab('continue')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'continue'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Continue Watching</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                activeTab === 'continue' ? 'bg-black/30 text-white' : 'bg-white/10 text-neutral-400'
              }`}
            >
              {historyItems.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('watchlist')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'watchlist'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>Saved Watchlist</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                activeTab === 'watchlist' ? 'bg-black/30 text-white' : 'bg-white/10 text-neutral-400'
              }`}
            >
              {watchlistItems.length}
            </span>
          </button>
        </div>

        {/* Tab 1: Continue Watching */}
        {activeTab === 'continue' && (
          <div>
            {!user ? (
              <div className="text-center py-20 space-y-4 max-w-sm mx-auto">
                <div className="w-16 h-16 rounded-full bg-neutral-900 border border-white/10 flex items-center justify-center mx-auto text-neutral-500">
                  <UserIcon className="w-8 h-8" />
                </div>
                <h2 className="text-lg font-bold text-white">Sign In Required</h2>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Continue Watching is an account feature saved to your profile and MongoDB. Please sign in or create an account to resume your movies in progress.
                </p>
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all hover:scale-105 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Sign In / Create Account</span>
                </button>
              </div>
            ) : historyItems.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {historyItems.map(item => {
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
                      className="group rounded-2xl overflow-hidden bg-neutral-900 border border-white/10 shadow-xl hover:border-red-500/40 transition-all duration-300 relative flex flex-col"
                    >
                      {/* Remove button */}
                      <button
                        onClick={() => removeFromWatchHistory(item.id)}
                        title="Remove from history"
                        className="absolute top-2.5 right-2.5 z-20 p-1.5 rounded-full bg-black/70 hover:bg-red-600 text-neutral-300 hover:text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>

                      <Link href={resumeUrl} className="block relative aspect-video bg-neutral-950 overflow-hidden">
                        <img
                          src={item.media.backdrop_path || item.media.poster_path}
                          alt={item.media.title}
                          onError={e => {
                            const target = e.currentTarget;
                            if (item.media.poster_path && target.src !== item.media.poster_path) {
                              target.src = item.media.poster_path;
                            }
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-center justify-center">
                          <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xl shadow-red-600/40 group-hover:scale-110 transition-transform">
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

                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <Link href={resumeUrl} className="block">
                            <h4 className="text-sm font-bold text-white truncate group-hover:text-red-400 transition-colors">
                              {item.media.title}
                            </h4>
                          </Link>
                          <div className="flex items-center justify-between text-xs text-neutral-400 mt-1.5">
                            <span>
                              {item.media.type !== 'movie'
                                ? `Season ${item.season || 1} • Ep ${item.episode || 1}`
                                : 'Movie'}
                            </span>
                            <span className="font-semibold text-neutral-300">
                              {remainingMins}m left ({Math.round(progressPercent)}%)
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
                          <span className="text-[11px] text-neutral-500">
                            Last watched {new Date(item.updatedAt).toLocaleDateString()}
                          </span>
                          <Link
                            href={resumeUrl}
                            className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-400 transition-colors"
                          >
                            <span>Resume</span>
                            <Play className="w-3 h-3 fill-current" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20 space-y-4 max-w-sm mx-auto">
                <div className="w-16 h-16 rounded-full bg-neutral-900 border border-white/10 flex items-center justify-center mx-auto text-neutral-500">
                  <History className="w-8 h-8" />
                </div>
                <h2 className="text-lg font-bold text-white">No Movies in Progress</h2>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Start watching any movie or episode, and it will automatically appear here with your saved timestamp so you can resume anytime.
                </p>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all hover:scale-105"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start Watching</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Saved Watchlist */}
        {activeTab === 'watchlist' && (
          <div>
            {watchlistItems.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 justify-items-center">
                {watchlistItems.map(media => (
                  <MediaCard key={media.id} media={media} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 space-y-4 max-w-sm mx-auto">
                <div className="w-16 h-16 rounded-full bg-neutral-900 border border-white/10 flex items-center justify-center mx-auto text-neutral-500">
                  <Bookmark className="w-8 h-8" />
                </div>
                <h2 className="text-lg font-bold text-white">Your Watchlist is Empty</h2>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Click the bookmark icon on any movie, anime, or series to save it here for later.
                </p>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all hover:scale-105"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Explore Content</span>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode="signin"
      />
    </>
  );
}
