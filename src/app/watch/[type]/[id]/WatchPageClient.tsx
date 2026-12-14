'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Star, Check, Plus, Film, ChevronLeft } from 'lucide-react';
import { MediaItem, Episode } from '@/types';
import VideoPlayer from '@/components/VideoPlayer';
import EpisodeSelector from '@/components/EpisodeSelector';
import MediaCard from '@/components/MediaCard';
import AdBanner from '@/components/AdBanner';
import { addToWatchlist, removeFromWatchlist, isInWatchlist } from '@/lib/storage';
import { generateSeasonEpisodes } from '@/lib/seriesEpisodes';

interface WatchPageClientProps {
  media: MediaItem;
  related: MediaItem[];
  initialSeasonNumber?: number;
  initialEpisodeNumber?: number;
  initialResumeSeconds?: number;
}

export default function WatchPageClient({
  media,
  related,
  initialSeasonNumber = 1,
  initialEpisodeNumber = 1,
  initialResumeSeconds = 0,
}: WatchPageClientProps) {
  const isSeries = media.type !== 'movie';
  const [episodes, setEpisodes] = useState<Episode[]>(() => {
    if (media.episodes && media.episodes.length > 0) return media.episodes;
    if (isSeries) return generateSeasonEpisodes(media, initialSeasonNumber);
    return [];
  });

  // Client-side fetch full season episodes if not already populated for all seasons
  useEffect(() => {
    if (isSeries) {
      fetch(`/api/episodes?id=${encodeURIComponent(media.id)}`)
        .then(res => res.json())
        .then(data => {
          if (data.episodes && Array.isArray(data.episodes) && data.episodes.length > 0) {
            setEpisodes(data.episodes);
            // Enrich currentEpisode with accurate title, runtime and still_path
            setCurrentEpisode(prev => {
              const matched = data.episodes.find(
                (e: Episode) =>
                  (e.season_number || 1) === (prev?.season_number || 1) &&
                  e.episode_number === prev?.episode_number
              );
              return matched ? { ...prev, ...matched } : prev;
            });
          }
        })
        .catch(err => console.warn('Could not fetch series episodes:', err));
    }
  }, [media.id, isSeries]);

  const defaultEp =
    episodes.find(
      e =>
        (e.season_number || 1) === initialSeasonNumber &&
        e.episode_number === initialEpisodeNumber
    ) ||
    episodes.find(e => e.episode_number === initialEpisodeNumber) ||
    episodes[0] || {
      id: `${media.id}-s${initialSeasonNumber}-ep-${initialEpisodeNumber}`,
      episode_number: initialEpisodeNumber,
      season_number: initialSeasonNumber,
      title: isSeries ? `Episode ${initialEpisodeNumber}` : 'Full Movie',
      stream_url: media.stream_url,
    };

  const [currentEpisode, setCurrentEpisode] = useState<Episode>(defaultEp);
  const [bookmarked, setBookmarked] = useState(() => isInWatchlist(media.id));

  const handleSelectEpisode = (ep: Episode) => {
    setCurrentEpisode(ep);
    if (typeof window !== 'undefined' && isSeries) {
      const url = new URL(window.location.href);
      url.searchParams.set('season', String(ep.season_number || 1));
      url.searchParams.set('ep', String(ep.episode_number));
      url.searchParams.delete('t');
      window.history.replaceState({}, '', url.toString());
    }
  };

  const toggleBookmark = () => {
    if (bookmarked) {
      removeFromWatchlist(media.id);
      setBookmarked(false);
    } else {
      addToWatchlist(media);
      setBookmarked(true);
    }
  };

  const handleNextEpisode = () => {
    if (!episodes.length) return;
    const currentIndex = episodes.findIndex(e => e.id === currentEpisode.id);
    if (currentIndex !== -1 && currentIndex < episodes.length - 1) {
      handleSelectEpisode(episodes[currentIndex + 1]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-18 sm:pt-24 pb-12 sm:pb-16 space-y-3 sm:space-y-6">
      {/* Breadcrumb / Title Bar */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <Link href="/" className="inline-flex items-center gap-1 text-[11px] sm:text-xs text-neutral-400 hover:text-white mb-0.5 transition-colors">
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Home</span>
            <span>/</span>
            <span className="capitalize">{media.type}</span>
          </Link>
          <h1 className="text-lg sm:text-3xl font-black text-white tracking-tight truncate">
            {media.title}
            {isSeries && currentEpisode && (
              <span className="text-red-500 font-normal text-xs sm:text-xl ml-1.5">
                (S{currentEpisode.season_number || 1} Ep{currentEpisode.episode_number})
              </span>
            )}
          </h1>
        </div>

        {/* Watchlist toggle */}
        <button
          onClick={toggleBookmark}
          className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-medium text-xs transition-colors"
        >
          {bookmarked ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">In Watchlist</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Add to Watchlist</span>
            </>
          )}
        </button>
      </div>

      {/* Main Video Player Container */}
      <div className="w-full">
        <VideoPlayer
          media={media}
          currentEpisode={currentEpisode}
          onNextEpisode={handleNextEpisode}
          initialResumeSeconds={initialResumeSeconds}
        />
      </div>

      {/* Monetization Ad Banner below player */}
      <AdBanner format="auto" />

      {/* Episode Selector (If series / anime / cartoon with multiple episodes) */}
      {isSeries && (
        <div className="w-full">
          <EpisodeSelector
            media={media}
            episodes={episodes}
            currentEpisode={currentEpisode}
            onSelectEpisode={handleSelectEpisode}
            totalSeasons={Math.max(
              media.seasons_count || 1,
              ...episodes.map(e => e.season_number || 1)
            )}
          />
        </div>
      )}

      {/* Metadata & Synopsis Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-6 rounded-2xl bg-neutral-900/60 border border-white/5">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-white">Storyline & Synopsis</h2>
          <p className="text-sm text-neutral-300 leading-relaxed">
            {media.overview || 'No synopsis available for this title.'}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            {media.genres?.map(genre => (
              <span
                key={genre}
                className="px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-neutral-300 border border-white/10"
              >
                {genre}
              </span>
            ))}
          </div>
        </div>

        {/* Media Details Sidebar */}
        <div className="space-y-3.5 text-xs text-neutral-300 border-t lg:border-t-0 lg:border-l border-white/10 lg:pl-8 pt-4 lg:pt-0">
          <div className="flex items-center justify-between">
            <span className="text-neutral-500">Rating:</span>
            <div className="flex items-center gap-1 font-bold text-yellow-400">
              <Star className="w-3.5 h-3.5 fill-yellow-400" />
              <span>{media.vote_average?.toFixed(1) || '8.5'} / 10</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-neutral-500">Release Year:</span>
            <span className="font-semibold text-white">{media.release_date || '2024'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-neutral-500">Type:</span>
            <span className="font-semibold text-white uppercase">{media.type}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-neutral-500">Quality:</span>
            <span className="font-semibold text-emerald-400">{media.quality || '1080p HD'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-neutral-500">Audio:</span>
            <span className="font-semibold text-neutral-300">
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

                if (isIndian) {
                  if (media.hindi_youtube_id) {
                    return 'Official Hindi Dubbed (4K Ultra HD)';
                  }
                  return isSouthIndianPanIndia
                    ? 'Original Regional Audio (Telugu/Kannada)'
                    : 'Hindi (Original Audio)';
                }
                if (isAnime) {
                  return media.sub_or_dub === 'both'
                    ? 'Japanese SUB & English DUB'
                    : 'Japanese (Original with Subtitles)';
                }
                return 'English (Original Theatrical)';
              })()}
            </span>
          </div>
        </div>
      </div>

      {/* Recommended & Related Titles */}
      {related.length > 0 && (
        <div className="space-y-4 pt-4">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Film className="w-5 h-5 text-red-500" />
            You May Also Like
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {related.slice(0, 6).map(item => (
              <MediaCard key={item.id} media={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

