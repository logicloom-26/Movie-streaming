'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Clapperboard, Sparkles, Tv, Film, Flame, Heart } from 'lucide-react';
import { MediaItem } from '@/types';
import MediaCard from './MediaCard';

export type IconType = 'movie' | 'anime' | 'series' | 'kdrama' | 'cartoon' | 'flame';

interface MediaRowProps {
  title: string;
  items: MediaItem[];
  iconType?: IconType;
  viewAllHref?: string;
}

const iconMap = {
  movie: Clapperboard,
  anime: Sparkles,
  series: Tv,
  kdrama: Heart,
  cartoon: Film,
  flame: Flame,
};

export default function MediaRow({ title, items, iconType, viewAllHref }: MediaRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const Icon = iconType ? iconMap[iconType] : null;

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = clientWidth * 0.75;
      rowRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (!items || items.length === 0) return null;

  return (
    <section className="relative my-8 px-4 sm:px-6 lg:px-8 group/section">
      {/* Row Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          {Icon && (
            <div className="p-2 rounded-xl bg-red-600/15 border border-red-500/20 text-red-500 shadow-md shadow-red-600/10">
              <Icon className="w-5 h-5" />
            </div>
          )}
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              {title}
            </h2>
          </div>
        </div>

        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="text-xs font-bold text-red-400 hover:text-red-300 transition-colors flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600/10 border border-red-500/20 hover:bg-red-600/20"
          >
            Explore All
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {/* Row Slider Container */}
      <div className="relative">
        {/* Left Arrow Button */}
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 -ml-3 z-30 w-11 h-11 rounded-full bg-black/90 hover:bg-red-600 border border-white/20 text-white flex items-center justify-center opacity-0 group-hover/section:opacity-100 transition-all shadow-2xl backdrop-blur-md hover:scale-110 active:scale-95"
          aria-label="Scroll Left"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Scrollable list */}
        <div
          ref={rowRef}
          className="flex items-start gap-5 overflow-x-auto hide-scrollbar scroll-smooth py-3 px-1"
        >
          {items.map(media => (
            <MediaCard key={media.id} media={media} />
          ))}
        </div>

        {/* Right Arrow Button */}
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 -mr-3 z-30 w-11 h-11 rounded-full bg-black/90 hover:bg-red-600 border border-white/20 text-white flex items-center justify-center opacity-0 group-hover/section:opacity-100 transition-all shadow-2xl backdrop-blur-md hover:scale-110 active:scale-95"
          aria-label="Scroll Right"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </section>
  );
}
