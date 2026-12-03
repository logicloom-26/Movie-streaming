'use client';

import React, { useState, useMemo } from 'react';
import { Heart, Mic, Subtitles, Sparkles, Search, MessageSquarePlus, Layers, X } from 'lucide-react';
import { MediaItem } from '@/types';
import MediaCard from '@/components/MediaCard';
import SuggestionModal from '@/components/SuggestionModal';

interface KDramaClientProps {
  initialItems: MediaItem[];
}

type TabType = 'all' | 'dub' | 'multi' | 'romance';

export default function KDramaClient({ initialItems }: KDramaClientProps) {
  const [selectedTab, setSelectedTab] = useState<TabType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestionModalOpen, setSuggestionModalOpen] = useState(false);

  const dubCount = useMemo(
    () => initialItems.filter(item => item.sub_or_dub === 'both' || item.sub_or_dub === 'dub').length,
    [initialItems]
  );
  const multiSeasonCount = useMemo(
    () => initialItems.filter(item => (item.seasons_count || 1) > 1).length,
    [initialItems]
  );
  const romanceCount = useMemo(
    () => initialItems.filter(item => item.genres?.includes('Romance')).length,
    [initialItems]
  );

  const filteredItems = useMemo(() => {
    return initialItems.filter(item => {
      if (selectedTab === 'dub' && item.sub_or_dub !== 'both' && item.sub_or_dub !== 'dub') {
        return false;
      }
      if (selectedTab === 'multi' && (item.seasons_count || 1) <= 1) {
        return false;
      }
      if (selectedTab === 'romance' && !item.genres?.includes('Romance')) {
        return false;
      }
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
    { id: 'all', label: 'All Complete K-Dramas', count: initialItems.length, icon: Sparkles },
    { id: 'dub', label: 'English Dub Available', count: dubCount, icon: Mic },
    { id: 'multi', label: 'Multi-Season Hits', count: multiSeasonCount, icon: Layers },
    { id: 'romance', label: 'Romance & Comedy', count: romanceCount, icon: Heart },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-8">
      {/* Header Banner */}
      <div className="relative rounded-3xl p-6 sm:p-10 bg-gradient-to-br from-neutral-900 via-neutral-900/90 to-neutral-950 border border-white/10 shadow-2xl overflow-hidden">
        {/* Ambient glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-rose-600/20 via-red-600/10 to-transparent blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-gradient-to-tr from-pink-600/15 via-red-600/10 to-transparent blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-rose-500/20 via-pink-500/20 to-red-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold tracking-wide uppercase">
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
              <span>🇰🇷 Complete K-Drama Series • English Dub &amp; Sub</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-gradient-to-tr from-rose-600 via-red-600 to-pink-600 text-white shadow-lg shadow-rose-600/30">
                <Heart className="w-7 h-7 fill-current" />
              </div>
              <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                Popular Complete K-Dramas
              </h1>
            </div>

            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Binge full, completed Korean drama series in HD with official <strong>English Dub</strong> audio tracks and multi-language subtitles via the player&rsquo;s <strong>Audio / [CC]</strong> controls.
            </p>
          </div>

          {/* Quick Request Button */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-3 flex-shrink-0">
            <button
              onClick={() => setSuggestionModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-lg shadow-red-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Request a K-Drama</span>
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
            placeholder="Search K-Dramas..."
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

      {/* Helpful Audio Tip Banner */}
      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-200">
        <Subtitles className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>
          <strong>Audio &amp; Dub Tip:</strong> Streams start in <strong>Korean audio with English subtitles</strong>. For series marked <strong>KOR • MULTI-AUDIO</strong>, check the player&rsquo;s <strong>⚙️ Settings → Audio</strong> track menu or switch between <strong>VidLink</strong>, <strong>AutoEmbed</strong>, <strong>VidFast</strong>, and <strong>2Embed</strong> for English-dubbed mirrors.
        </span>
      </div>

      {/* Grid of Titles */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 justify-items-center">
          {filteredItems.map(item => (
            <MediaCard key={item.id} media={item} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 space-y-4 rounded-3xl bg-neutral-900/40 border border-white/5 p-8">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-600/10 border border-red-500/20 text-red-500 flex items-center justify-center">
            <Search className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">No K-Dramas found</h3>
            <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
              We couldn&rsquo;t find anything matching &ldquo;{searchQuery}&rdquo;. Request it and we&rsquo;ll add it!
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
              Request This K-Drama
            </button>
          </div>
        </div>
      )}

      {/* Bottom Request Callout */}
      <div className="rounded-2xl p-6 bg-gradient-to-r from-rose-950/30 via-neutral-900 to-neutral-950 border border-rose-500/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="space-y-1">
          <p className="text-sm font-bold text-white">
            Missing your favourite K-Drama or English Dub?
          </p>
          <p className="text-xs text-neutral-400">
            Request any Korean series (e.g. Lovely Runner, Goblin, Weak Hero Class) and we&rsquo;ll add it quickly!
          </p>
        </div>
        <button
          onClick={() => setSuggestionModalOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-md shadow-red-600/30 hover:scale-105 transition-all flex-shrink-0 cursor-pointer"
        >
          Request K-Drama Now
        </button>
      </div>

      {/* Suggestion Modal pre-selected with K-Drama + English Dub */}
      <SuggestionModal
        isOpen={suggestionModalOpen}
        onClose={() => setSuggestionModalOpen(false)}
        initialTitle={searchQuery}
        initialType="kdrama"
        initialLanguage="English Dub"
      />
    </div>
  );
}
