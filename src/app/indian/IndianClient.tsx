'use client';

import React, { useState, useMemo } from 'react';
import { Film, Clapperboard, Tv, Sparkles, Search, MessageSquarePlus, Heart, X } from 'lucide-react';
import { MediaItem } from '@/types';
import MediaCard from '@/components/MediaCard';
import SuggestionModal from '@/components/SuggestionModal';

interface IndianClientProps {
  initialItems: MediaItem[];
}

type TabType = 'all' | 'movie' | 'tv' | 'cartoon';

export default function IndianClient({ initialItems }: IndianClientProps) {
  const [selectedTab, setSelectedTab] = useState<TabType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestionModalOpen, setSuggestionModalOpen] = useState(false);

  const moviesCount = useMemo(
    () => initialItems.filter(item => item.type === 'movie').length,
    [initialItems]
  );
  const seriesCount = useMemo(
    () => initialItems.filter(item => item.type === 'tv').length,
    [initialItems]
  );
  const cartoonCount = useMemo(
    () => initialItems.filter(item => item.type === 'cartoon').length,
    [initialItems]
  );

  const filteredItems = useMemo(() => {
    return initialItems.filter(item => {
      // Tab filter
      if (selectedTab !== 'all' && item.type !== selectedTab) {
        return false;
      }
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesOriginal = item.original_title?.toLowerCase().includes(q);
        const matchesGenre = item.genres?.some(g => g.toLowerCase().includes(q));
        const matchesOverview = item.overview?.toLowerCase().includes(q);
        return matchesTitle || matchesOriginal || matchesGenre || matchesOverview;
      }
      return true;
    });
  }, [initialItems, selectedTab, searchQuery]);

  const tabs: { id: TabType; label: string; count: number; icon: React.ElementType }[] = [
    { id: 'all', label: 'All Indian Titles', count: initialItems.length, icon: Sparkles },
    { id: 'movie', label: 'Bollywood & South Movies', count: moviesCount, icon: Clapperboard },
    { id: 'tv', label: 'Desi Web Series', count: seriesCount, icon: Tv },
    { id: 'cartoon', label: 'Animation & Kids', count: cartoonCount, icon: Film },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-8">
      {/* Header Banner */}
      <div className="relative rounded-3xl p-6 sm:p-10 bg-gradient-to-br from-neutral-900 via-neutral-900/90 to-neutral-950 border border-white/10 shadow-2xl overflow-hidden">
        {/* Ambient glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-orange-600/20 via-red-600/10 to-transparent blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-gradient-to-tr from-amber-600/15 via-red-600/10 to-transparent blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-orange-500/20 via-amber-500/20 to-red-500/20 border border-orange-500/30 text-orange-300 text-xs font-bold tracking-wide uppercase">
              <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
              <span>Desi OTT & Cinema Collection</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-gradient-to-tr from-orange-600 via-red-600 to-rose-600 text-white shadow-lg shadow-red-600/30">
                <Clapperboard className="w-7 h-7" />
              </div>
              <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                Indian Blockbusters &amp; Desi Series
              </h1>
            </div>

            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Explore high-octane Bollywood hits, epic South Indian cinema, and critically acclaimed Indian web series in full HD with multi-language support.
            </p>
          </div>

          {/* Quick Request Button */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-3 flex-shrink-0">
            <button
              onClick={() => setSuggestionModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-lg shadow-red-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Suggest a Bollywood Movie</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const active = selectedTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                  active
                    ? 'bg-red-600 border-red-500 text-white shadow-md shadow-red-600/30'
                    : 'bg-white/5 border-white/10 text-neutral-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    active ? 'bg-black/30 text-white' : 'bg-white/10 text-neutral-300'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search Indian titles..."
            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-9 pr-9 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Grid of Titles */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 justify-items-center">
          {filteredItems.map(item => (
            <MediaCard key={item.id} media={item} />
          ))}
        </div>
      ) : (
        /* Empty Search State */
        <div className="text-center py-16 space-y-4 rounded-3xl bg-neutral-900/40 border border-white/5 p-8">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-600/10 border border-red-500/20 text-red-500 flex items-center justify-center">
            <Search className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">No Indian titles found</h3>
            <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
              We couldn&rsquo;t find anything matching &ldquo;{searchQuery}&rdquo;. Tell us and we&rsquo;ll add it!
            </p>
          </div>
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              onClick={() => setSearchQuery('')}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-neutral-300 hover:text-white transition-colors"
            >
              Clear Search
            </button>
            <button
              onClick={() => setSuggestionModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-600/30 transition-all hover:scale-105"
            >
              Request This Movie
            </button>
          </div>
        </div>
      )}

      {/* Bottom Request Callout */}
      <div className="rounded-2xl p-6 bg-gradient-to-r from-red-950/30 via-neutral-900 to-neutral-950 border border-red-500/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="space-y-1">
          <p className="text-sm font-bold text-white flex items-center justify-center sm:justify-start gap-2">
            <span>Can&rsquo;t find your favourite Indian movie or series?</span>
          </p>
          <p className="text-xs text-neutral-400">
            &ldquo;I will try my very best to add your favourite movie!&rdquo; &mdash; Thank you for visiting my website ❤️
          </p>
        </div>
        <button
          onClick={() => setSuggestionModalOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-md shadow-red-600/30 hover:scale-105 transition-all flex-shrink-0 cursor-pointer"
        >
          Request Title Now
        </button>
      </div>

      {/* Suggestion Modal */}
      <SuggestionModal
        isOpen={suggestionModalOpen}
        onClose={() => setSuggestionModalOpen(false)}
        initialTitle={searchQuery}
      />
    </div>
  );
}
