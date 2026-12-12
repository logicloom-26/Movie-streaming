'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import MediaCard from '@/components/MediaCard';
import { Clapperboard, Sparkles, ArrowRight } from 'lucide-react';
import { MediaItem } from '@/types';

type MovieFilter = 'all' | 'marvel' | 'indian' | 'hollywood';

export default function MoviesClient({ initialMovies }: { initialMovies: MediaItem[] }) {
  const searchParams = useSearchParams();
  const initialFilter = (searchParams.get('filter') as MovieFilter) || 'all';
  const [filter, setFilter] = useState<MovieFilter>(
    ['all', 'marvel', 'indian', 'hollywood'].includes(initialFilter) ? initialFilter : 'all'
  );

  useEffect(() => {
    const param = searchParams.get('filter') as MovieFilter;
    if (param && ['all', 'marvel', 'indian', 'hollywood'].includes(param)) {
      setFilter(param);
    }
  }, [searchParams]);

  const counts = useMemo(() => {
    const marvel = initialMovies.filter(m => m.genres.includes('Marvel')).length;
    const indian = initialMovies.filter(m => m.genres.includes('Indian') || m.genres.includes('Bollywood')).length;
    const hollywood = initialMovies.filter(m => !m.genres.includes('Indian') && !m.genres.includes('Bollywood')).length;
    return { all: initialMovies.length, marvel, indian, hollywood };
  }, [initialMovies]);

  const filteredMovies = useMemo(() => {
    if (filter === 'marvel') return initialMovies.filter(m => m.genres.includes('Marvel'));
    if (filter === 'indian') return initialMovies.filter(m => m.genres.includes('Indian') || m.genres.includes('Bollywood'));
    if (filter === 'hollywood') return initialMovies.filter(m => !m.genres.includes('Indian') && !m.genres.includes('Bollywood'));
    return initialMovies;
  }, [initialMovies, filter]);

  const tabs: { id: MovieFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All Movies', count: counts.all },
    { id: 'marvel', label: 'Marvel', count: counts.marvel },
    { id: 'indian', label: 'Indian & Bollywood', count: counts.indian },
    { id: 'hollywood', label: 'Hollywood & Global', count: counts.hollywood },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-600/10 border border-red-500/20 text-red-500">
            <Clapperboard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Free Movies</h1>
            <p className="text-xs text-neutral-400">
              Stream Bollywood, Marvel, Hollywood, and global blockbusters in HD
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1 sm:pb-0">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === t.id
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                  : 'bg-white/5 text-neutral-300 hover:bg-white/10 border border-white/10'
              }`}
            >
              {t.id === 'marvel' && <Sparkles className="w-3.5 h-3.5" />}
              <span>{t.label}</span>
              <span className="px-1.5 py-0.5 rounded-md bg-black/30 text-[10px]">{t.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 justify-items-center">
        {filteredMovies.map(movie => (
          <MediaCard key={movie.id} media={movie} />
        ))}
      </div>

      {filter === 'marvel' && (
        <div className="flex items-center justify-center pt-2">
          <Link
            href="/marvel"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all shadow-lg shadow-red-600/30"
          >
            <span>Browse Full Phase-Wise MCU Hub (Movies + Disney+ Series)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
