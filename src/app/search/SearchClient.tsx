'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, Sparkles, Filter, Film, MessageSquarePlus } from 'lucide-react';
import { MediaItem } from '@/types';
import MediaCard from '@/components/MediaCard';
import SuggestionModal from '@/components/SuggestionModal';
import { searchMedia, CURATED_CATALOG } from '@/lib/api';

export default function SearchClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialQuery = searchParams.get('q') || '';
  const initialType = searchParams.get('type') || 'all';

  const [query, setQuery] = useState(initialQuery);
  const [filterType, setFilterType] = useState(initialType);
  const [results, setResults] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [suggestionModalOpen, setSuggestionModalOpen] = useState(false);

  useEffect(() => {
    const doSearch = async () => {
      setLoading(true);
      if (!query.trim()) {
        const filtered = filterType === 'all' 
          ? CURATED_CATALOG 
          : CURATED_CATALOG.filter(c => c.type === filterType);
        setResults(filtered);
        setLoading(false);
        return;
      }

      const res = await searchMedia(query, filterType);
      setResults(res);
      setLoading(false);
    };

    const timer = setTimeout(() => {
      doSearch();
    }, 250);

    return () => clearTimeout(timer);
  }, [query, filterType]);

  const categories = [
    { id: 'all', label: 'All Titles' },
    { id: 'movie', label: 'Movies' },
    { id: 'tv', label: 'TV Shows' },
    { id: 'kdrama', label: 'K-Dramas' },
    { id: 'anime', label: 'Anime' },
    { id: 'cartoon', label: 'Cartoons' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-6">
      {/* Header and Search input */}
      <div className="max-w-2xl mx-auto text-center space-y-4">
        <h1 className="text-3xl font-black text-white tracking-tight">
          Find Any <span className="text-red-500">Movie</span> or <span className="text-red-500">Anime</span>
        </h1>
        <div className="relative">
          <input
            type="text"
            placeholder="Search by title, genre (e.g. Demon Slayer, Dune, Action)..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full bg-neutral-900 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-sm text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-500 shadow-2xl transition-all"
            autoFocus
          />
          <Search className="w-5 h-5 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setFilterType(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              filterType === cat.id
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/30 scale-105'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Results Section */}
      <div className="pt-4">
        <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-6">
          <h2 className="text-sm font-semibold text-neutral-300">
            {loading ? 'Searching...' : `Found ${results.length} Titles`}
          </h2>
          <button
            onClick={() => setSuggestionModalOpen(true)}
            className="flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:text-red-300 transition-colors cursor-pointer"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>Request a Title</span>
          </button>
        </div>

        {results.length > 0 ? (
          <div className="space-y-10">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 justify-items-center">
              {results.map(item => (
                <MediaCard key={item.id} media={item} />
              ))}
            </div>

            {/* Prompt at bottom of search */}
            <div className="p-6 rounded-2xl bg-neutral-900 border border-white/10 text-center space-y-2 max-w-lg mx-auto">
              <h4 className="text-sm font-bold text-white">Can&rsquo;t find what you&rsquo;re looking for?</h4>
              <p className="text-xs text-neutral-400">
                Let us know what movie, series, or anime you want and we&rsquo;ll add it for you.
              </p>
              <button
                onClick={() => setSuggestionModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 mt-1 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all hover:scale-105 cursor-pointer"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>Suggest a Movie</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-16 space-y-4 max-w-md mx-auto">
            <Film className="w-12 h-12 text-neutral-600 mx-auto" />
            <h3 className="text-base font-bold text-white">
              {query ? `No results found for "${query}"` : 'No results found'}
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              We couldn&rsquo;t find this in our catalog. Request it now and our team will be notified directly by email to add it!
            </p>
            <button
              onClick={() => setSuggestionModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all hover:scale-105 cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>{query ? `Request "${query}"` : 'Suggest a Movie'}</span>
            </button>
          </div>
        )}
      </div>

      <SuggestionModal
        isOpen={suggestionModalOpen}
        onClose={() => setSuggestionModalOpen(false)}
        initialTitle={query}
      />
    </div>
  );
}

