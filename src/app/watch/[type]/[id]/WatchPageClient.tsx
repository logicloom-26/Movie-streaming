'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Star, Check, Plus, Film } from 'lucide-react';
import { MediaItem, Episode } from '@/types';
import VideoPlayer from '@/components/VideoPlayer';
import EpisodeSelector from '@/components/EpisodeSelector';
import MediaCard from '@/components/MediaCard';
import AdBanner from '@/components/AdBanner';
import { addToWatchlist, removeFromWatchlist, isInWatchlist } from '@/lib/storage';

interface WatchPageClientProps {
  media: MediaItem;
  related: MediaItem[];
  initialEpisodeNumber?: number;
}

export default function WatchPageClient({
  media,
  related,
  initialEpisodeNumber = 1,
}: WatchPageClientProps) {
  const isSeries = media.type !== 'movie';
  const episodes = (media.episodes && media.episodes.length > 0)
    ? media.episodes
    : isSeries
      ? Array.from({ length: 12 }, (_, i) => ({
          id: `${media.id}-s1-ep-${i + 1}`,
          episode_number: i + 1,
          season_number: 1,
          title: `Episode ${i + 1}`,
          duration: '45m',
          overview: `${media.title} - Episode ${i + 1}`,
        }))
      : [];

  const defaultEp =
    episodes.find(e => e.episode_number === initialEpisodeNumber) ||
    episodes[0] || {
      id: `${media.id}-ep-1`,
      episode_number: 1,
      season_number: 1,
      title: isSeries ? 'Episode 1' : 'Full Movie',
      stream_url: media.stream_url,
    };

  const [currentEpisode, setCurrentEpisode] = useState<Episode>(defaultEp);
  const [bookmarked, setBookmarked] = useState(() => isInWatchlist(media.id));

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
      setCurrentEpisode(episodes[currentIndex + 1]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-12 sm:pb-16 space-y-4 sm:space-y-8">
      {/* Breadcrumb / Title Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-neutral-400 mb-1">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="capitalize">{media.type}</span>
            <span>/</span>
            <span className="text-neutral-200 truncate max-w-[160px] sm:max-w-xs">{media.title}</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight">
            {media.title}
            {isSeries && currentEpisode && (
              <span className="text-red-500 font-normal text-sm sm:text-xl ml-1.5 sm:ml-2">
                - S{currentEpisode.season_number || 1} Ep{currentEpisode.episode_number}: {currentEpisode.title}
              </span>
            )}
          </h1>
        </div>

        {/* Watchlist toggle */}
        <button
          onClick={toggleBookmark}
          className="flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-medium text-xs transition-colors"
        >
          {bookmarked ? (
            <>
              <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
              <span>In Watchlist</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Add to Watchlist</span>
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
        />
      </div>

      {/* Monetization Ad Banner below player */}
      <AdBanner format="leaderboard" />

      {/* Episode Selector (If series / anime / cartoon with multiple episodes) */}
      {isSeries && (
        <div className="w-full">
          <EpisodeSelector
            episodes={episodes}
            currentEpisode={currentEpisode}
            onSelectEpisode={setCurrentEpisode}
            totalSeasons={media.seasons_count || 1}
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

