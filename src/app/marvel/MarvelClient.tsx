'use client';

import React, { useMemo, useState } from 'react';
import { Shield, Film, Tv, Search, Sparkles, Layers, X } from 'lucide-react';
import { MediaItem } from '@/types';
import MediaCard from '@/components/MediaCard';

type PhaseKey = 'all' | 'Phase 1' | 'Phase 2' | 'Phase 3' | 'Phase 4' | 'Phase 5' | 'Multiverse';
type TypeFilter = 'all' | 'movie' | 'tv';

const PHASE_META: {
  key: Exclude<PhaseKey, 'all'>;
  title: string;
  subtitle: string;
  years: string;
}[] = [
  {
    key: 'Phase 1',
    title: 'Phase 1 — The Infinity Saga Begins',
    subtitle: 'Original Avengers origin stories leading to the Battle of New York',
    years: '2008 – 2012',
  },
  {
    key: 'Phase 2',
    title: 'Phase 2 — Expanding the Universe',
    subtitle: 'Aftermath of New York, Guardians of the Galaxy, Age of Ultron & Ant-Man',
    years: '2013 – 2015',
  },
  {
    key: 'Phase 3',
    title: 'Phase 3 — Civil War to Endgame',
    subtitle: 'Doctor Strange, Wakanda, Spider-Man, Infinity War & Endgame finale',
    years: '2016 – 2019',
  },
  {
    key: 'Phase 4',
    title: 'Phase 4 — Movies & Disney+ Originals',
    subtitle: 'WandaVision, Loki, Moon Knight, Shang-Chi & No Way Home',
    years: '2021 – 2022',
  },
  {
    key: 'Phase 5',
    title: 'Phase 5 — The Multiverse Saga',
    subtitle: 'Guardians Vol. 3, Deadpool & Wolverine, Agatha All Along & Daredevil: Born Again',
    years: '2023 – 2025',
  },
  {
    key: 'Multiverse',
    title: 'Marvel Multiverse Animation',
    subtitle: 'Animated Spider-Verse adventures across dimensions',
    years: '2023',
  },
];

export default function MarvelClient({ initialItems }: { initialItems: MediaItem[] }) {
  const [selectedPhase, setSelectedPhase] = useState<PhaseKey>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const phaseCounts = useMemo(() => {
    const map: Record<string, number> = { all: initialItems.length };
    for (const p of PHASE_META) {
      map[p.key] = initialItems.filter(item => item.mcu_phase === p.key).length;
    }
    return map;
  }, [initialItems]);

  const filteredItems = useMemo(() => {
    return initialItems.filter(item => {
      if (selectedPhase !== 'all' && item.mcu_phase !== selectedPhase) {
        return false;
      }
      if (typeFilter !== 'all' && item.type !== typeFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesGenre = item.genres?.some(g => g.toLowerCase().includes(q));
        const matchesPhase = item.mcu_phase?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesGenre && !matchesPhase) return false;
      }
      return true;
    });
  }, [initialItems, selectedPhase, typeFilter, searchQuery]);

  const groupedByPhase = useMemo(() => {
    return PHASE_META.map(meta => ({
      ...meta,
      items: filteredItems.filter(item => item.mcu_phase === meta.key),
    })).filter(group => group.items.length > 0);
  }, [filteredItems]);

  const totalMovies = useMemo(() => initialItems.filter(i => i.type === 'movie').length, [initialItems]);
  const totalSeries = useMemo(() => initialItems.filter(i => i.type === 'tv').length, [initialItems]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-20 space-y-6">
      {/* Marvel Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-red-500/25 bg-gradient-to-br from-red-950/60 via-[#0d0e14] to-neutral-950 p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/30 text-red-400 text-[11px] font-black uppercase tracking-wider">
              <Shield className="w-3.5 h-3.5" />
              <span>Phase-Wise Complete Collection</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Marvel Cinematic Universe
            </h1>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Watch all <strong className="text-white">{totalMovies} Marvel movies</strong> and{' '}
              <strong className="text-white">{totalSeries} MCU series</strong> organized chronologically from{' '}
              <span className="text-red-400 font-semibold">Phase 1 (2008)</span> through{' '}
              <span className="text-red-400 font-semibold">Phase 5 (2025)</span>.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/10 self-start md:self-center">
            {[
              { id: 'all' as TypeFilter, label: 'All', icon: Layers },
              { id: 'movie' as TypeFilter, label: `Movies (${totalMovies})`, icon: Film },
              { id: 'tv' as TypeFilter, label: `Series (${totalSeries})`, icon: Tv },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setTypeFilter(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    typeFilter === tab.id
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                      : 'text-neutral-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Phase Filter Bar & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
          <button
            onClick={() => setSelectedPhase('all')}
            className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedPhase === 'all'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10 border border-white/10'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>All Phases</span>
            <span className="px-1.5 py-0.5 rounded-md bg-black/30 text-[10px]">{phaseCounts.all}</span>
          </button>

          {PHASE_META.map(p => (
            <button
              key={p.key}
              onClick={() => setSelectedPhase(p.key)}
              className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedPhase === p.key
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                  : 'bg-white/5 text-neutral-300 hover:bg-white/10 border border-white/10'
              }`}
            >
              <span>{p.key}</span>
              <span className="px-1.5 py-0.5 rounded-md bg-black/30 text-[10px]">
                {phaseCounts[p.key] || 0}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Iron Man, Loki, Phase 3..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-9 text-xs text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Phase-Wise Sections */}
      {groupedByPhase.length > 0 ? (
        <div className="space-y-10">
          {groupedByPhase.map(group => (
            <section key={group.key} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-white/10">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-red-600 text-white text-[10px] font-black uppercase tracking-wider">
                      {group.key}
                    </span>
                    <span className="text-xs font-semibold text-neutral-400">{group.years}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white mt-1 tracking-tight">
                    {group.title}
                  </h2>
                  <p className="text-xs text-neutral-400">{group.subtitle}</p>
                </div>
                <span className="text-xs font-bold text-neutral-400 shrink-0">
                  {group.items.length} {group.items.length === 1 ? 'Title' : 'Titles'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 justify-items-center">
                {group.items.map(item => (
                  <MediaCard key={item.id} media={item} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-neutral-900/50 p-10 text-center space-y-2">
          <p className="text-sm font-bold text-white">No Marvel titles match your filter</p>
          <p className="text-xs text-neutral-400">
            Try switching back to All Phases or clearing your search box.
          </p>
        </div>
      )}
    </div>
  );
}
