'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, Star, Plus, Check } from 'lucide-react';
import { MediaItem } from '@/types';
import { addToWatchlist, removeFromWatchlist, isInWatchlist } from '@/lib/storage';

interface MediaCardProps {
  media: MediaItem;
}

export default function MediaCard({ media }: MediaCardProps) {
  const [bookmarked, setBookmarked] = useState(false);
  const [imgSrc, setImgSrc] = useState(media.poster_path || media.backdrop_path || '');
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setBookmarked(isInWatchlist(media.id));
    setImgSrc(media.poster_path || media.backdrop_path || '');
    setImgFailed(false);
  }, [media.id, media.poster_path, media.backdrop_path]);

  const toggleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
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
    <div className="group relative flex flex-col flex-shrink-0 w-36 min-[420px]:w-40 sm:w-52 transition-all duration-300">
      {/* Poster Thumbnail Box */}
      <Link
        href={watchUrl}
        className="block relative aspect-[2/3] w-full rounded-2xl overflow-hidden bg-neutral-900 border border-white/10 shadow-xl group-hover:shadow-2xl group-hover:shadow-red-600/20 group-hover:border-red-500/50 group-hover:scale-105 transition-all duration-300"
      >
        {imgSrc && !imgFailed ? (
          <img
            src={imgSrc}
            alt={media.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            onError={() => {
              if (imgSrc !== media.backdrop_path && media.backdrop_path) {
                setImgSrc(media.backdrop_path);
              } else {
                setImgFailed(true);
              }
            }}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-neutral-800 to-neutral-950 p-4 text-center">
            <span className="text-sm font-bold text-neutral-300 line-clamp-3">{media.title}</span>
            <span className="text-[10px] text-neutral-500 mt-1 uppercase tracking-wider">{media.type}</span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10 pointer-events-none">
          {media.quality && (
            <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-md bg-black/80 backdrop-blur-md text-amber-300 border border-amber-300/30 shadow-md">
              {media.quality}
            </span>
          )}
          {/* Dub / Language Badge: Context-aware (Indian vs Anime vs Hollywood) */}
          {(() => {
            const isIndian = Boolean(
              media.genres?.some(g => ['Indian', 'Bollywood'].includes(g))
            );
            const rawId = String(media.tmdb_id || media.id)
              .replace('movie-', '')
              .replace('tv-', '')
              .replace('cartoon-', '')
              .replace('anime-', '');
            const isSouthIndianPanIndia = isIndian && ['579974', '801688', '587412'].includes(rawId);
            const isAnime = media.type === 'anime' || String(media.id).startsWith('anime-');
            const isKDrama = media.type === 'kdrama' || String(media.id).startsWith('kdrama-') || media.genres?.includes('K-Drama');

            if (isIndian) {
              if (media.hindi_youtube_id) {
                return (
                  <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-red-600 text-white shadow-md">
                    HINDI DUB 4K
                  </span>
                );
              }
              if (isSouthIndianPanIndia) {
                return (
                  <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-neutral-800/90 text-neutral-300 border border-white/20 shadow-md">
                    ORIGINAL AUDIO
                  </span>
                );
              }
              return (
                <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-emerald-600/90 text-white shadow-md">
                  HINDI
                </span>
              );
            }

            if (isKDrama) {
              if (media.sub_or_dub === 'both' || media.sub_or_dub === 'dub') {
                return (
                  <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-rose-600/90 text-white shadow-md">
                    ENG DUB
                  </span>
                );
              }
              return (
                <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-neutral-800/90 text-neutral-300 border border-white/20 shadow-md">
                  ENG SUB
                </span>
              );
            }

            if (isAnime && (media.sub_or_dub === 'both' || media.sub_or_dub === 'dub')) {
              return (
                <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-red-600/90 text-white shadow-md">
                  {media.sub_or_dub === 'both' ? 'SUB & DUB' : 'DUB'}
                </span>
              );
            }

            if (media.mcu_phase) {
              return (
                <span className="px-1.5 py-0.5 text-[9px] font-extrabold uppercase rounded bg-red-600/90 text-white shadow-md">
                  {media.mcu_phase}
                </span>
              );
            }

            return null;
          })()}
        </div>

        {/* Rating badge */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-md bg-black/80 backdrop-blur-md text-yellow-400 border border-white/10 shadow-md">
          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
          <span>{media.vote_average ? media.vote_average.toFixed(1) : '8.5'}</span>
        </div>

        {/* Hover overlay with action buttons */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3.5">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-11 h-11 rounded-full bg-red-600 text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </div>
            <button
              onClick={toggleBookmark}
              className="w-10 h-10 rounded-full bg-neutral-900/90 hover:bg-neutral-800 text-white border border-white/20 flex items-center justify-center transition-colors shadow-lg"
              title={bookmarked ? 'Remove from Watchlist' : 'Add to Watchlist'}
            >
              {bookmarked ? <Check className="w-4 h-4 text-emerald-400" /> : <Plus className="w-4 h-4" />}
            </button>
          </div>
          <span className="text-[11px] font-medium text-neutral-300 line-clamp-1">
            {media.genres?.slice(0, 2).join(' • ')}
          </span>
        </div>
      </Link>

      {/* Card Info below */}
      <div className="mt-2.5 px-1">
        <Link href={watchUrl} className="block">
          <h3 className="text-sm font-bold text-neutral-100 group-hover:text-red-400 transition-colors truncate">
            {media.title}
          </h3>
        </Link>
        <div className="flex items-center justify-between mt-1 text-xs text-neutral-400">
          <span className="capitalize font-medium text-[11px] px-1.5 py-0.5 rounded bg-white/5 border border-white/5">
            {media.type === 'tv' ? 'Series' : media.type}
          </span>
          <span className="text-neutral-400 font-medium">{media.release_date || '2024'}</span>
        </div>
      </div>
    </div>
  );
}
