'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, Plus, Check, Star, Info, Volume2, Sparkles, Film } from 'lucide-react';
import { MediaItem } from '@/types';
import { addToWatchlist, removeFromWatchlist, isInWatchlist } from '@/lib/storage';

interface HeroBannerProps {
  media: MediaItem;
}

export default function HeroBanner({ media }: HeroBannerProps) {
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    setBookmarked(isInWatchlist(media.id));
  }, [media.id]);

  const toggleBookmark = () => {
    if (bookmarked) {
      removeFromWatchlist(media.id);
      setBookmarked(false);
    } else {
      addToWatchlist(media);
      setBookmarked(true);
    }
  };

  const watchUrl = `/watch/${media.type}/${media.id}`;

  return (
    <div className="relative w-full h-[75vh] sm:h-[80vh] min-h-[460px] sm:min-h-[580px] max-h-[800px] overflow-hidden flex items-end">
      {/* Background Backdrop Image */}
      <div className="absolute inset-0 z-0">
        <img
          src={media.backdrop_path || media.poster_path}
          alt={media.title}
          className="w-full h-full object-cover object-center scale-100 transform transition-transform duration-1000 ease-out hover:scale-105"
        />
        {/* Multi-layered Cinematic Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-[#08090d]/65 via-35% to-transparent" />
        <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#08090d] via-[#08090d]/80 via-30% to-transparent w-3/4" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#08090d]/65 via-transparent to-transparent h-20 sm:h-28" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 sm:pb-16 w-full">
        <div className="max-w-2xl space-y-3 sm:space-y-4">
          {/* Badges & Tags */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <span className="flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-black uppercase tracking-wider rounded-lg bg-red-600 text-white shadow-lg shadow-red-600/40">
              <Sparkles className="w-3 h-3" />
              Featured {media.type}
            </span>

            {media.quality && (
              <span className="px-2 py-0.5 text-[11px] sm:text-xs font-bold rounded-md bg-black/60 backdrop-blur-md text-amber-300 border border-amber-300/30">
                {media.quality}
              </span>
            )}

            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[11px] sm:text-xs font-bold text-yellow-400 border border-white/10">
              <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
              <span>{media.vote_average.toFixed(1)}</span>
            </div>

            <span className="text-[11px] sm:text-xs font-medium text-neutral-300 bg-white/5 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/10">
              {media.release_date}
            </span>
          </div>

          {/* Huge Movie Title */}
          <h1 className="text-2xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08] drop-shadow-2xl">
            {media.title}
          </h1>

          {/* Genres */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {media.genres.map(genre => (
              <span
                key={genre}
                className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-white/10 text-neutral-200 border border-white/15 backdrop-blur-md"
              >
                {genre}
              </span>
            ))}
            {media.duration && (
              <span className="text-xs text-neutral-400 font-medium ml-1">
                • {media.duration}
              </span>
            )}
          </div>

          {/* Synopsis */}
          <p className="text-xs sm:text-base text-neutral-300/90 line-clamp-2 sm:line-clamp-3 leading-relaxed drop-shadow font-normal max-w-xl">
            {media.overview}
          </p>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-3.5 pt-2 sm:pt-3 w-full sm:w-auto">
            <Link
              href={watchUrl}
              className="flex items-center justify-center gap-2 px-3 sm:px-7 py-2.5 sm:py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs sm:text-sm shadow-2xl shadow-red-600/40 transition-all active:scale-95 group text-center"
            >
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white text-red-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current ml-0.5" />
              </div>
              <span className="truncate">Watch Now</span>
            </Link>

            <button
              onClick={toggleBookmark}
              className="flex items-center justify-center gap-2 px-3 sm:px-5 py-2.5 sm:py-3.5 rounded-xl bg-neutral-900/80 hover:bg-neutral-800 text-white font-semibold text-xs sm:text-sm border border-white/15 backdrop-blur-md transition-all active:scale-95 shadow-xl text-center cursor-pointer"
            >
              {bookmarked ? (
                <>
                  <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
                  <span className="truncate">In Watchlist</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="truncate">Add to Watchlist</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
