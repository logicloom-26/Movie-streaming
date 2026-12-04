'use client';

import React, { useState, useEffect } from 'react';
import { Play } from 'lucide-react';
import { Episode, MediaItem } from '@/types';
import { generateSeasonEpisodes, getSeasonDisplayName } from '@/lib/seriesEpisodes';

interface EpisodeSelectorProps {
  media?: MediaItem;
  episodes: Episode[];
  currentEpisode: Episode;
  onSelectEpisode: (ep: Episode) => void;
  totalSeasons?: number;
}

export default function EpisodeSelector({
  media,
  episodes,
  currentEpisode,
  onSelectEpisode,
  totalSeasons = 1,
}: EpisodeSelectorProps) {
  const [selectedSeason, setSelectedSeason] = useState(currentEpisode?.season_number || 1);

  // Sync selectedSeason if currentEpisode season changes from player or controls
  useEffect(() => {
    if (currentEpisode?.season_number && currentEpisode.season_number !== selectedSeason) {
      setSelectedSeason(currentEpisode.season_number);
    }
  }, [currentEpisode?.season_number]);

  // Group episodes or filter by selected season
  const existingSeasonEpisodes = episodes.filter(
    ep => (ep.season_number || 1) === selectedSeason
  );

  // If no static episodes exist for this season, accurately generate the season's episode list
  const filteredEpisodes: Episode[] =
    existingSeasonEpisodes.length > 0
      ? existingSeasonEpisodes
      : media
        ? generateSeasonEpisodes(media, selectedSeason)
        : Array.from({ length: 10 }, (_, i) => ({
            id: `s${selectedSeason}-ep-${i + 1}`,
            episode_number: i + 1,
            season_number: selectedSeason,
            title: `Episode ${i + 1}`,
            duration: '45m',
            overview: `Season ${selectedSeason}, Episode ${i + 1}`,
            still_path: undefined,
          }));

  return (
    <div className="w-full bg-neutral-900/80 border border-white/10 rounded-2xl p-4 sm:p-5">
      {/* Header & Season Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-white/10">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            Episodes
            <span className="text-xs font-normal text-neutral-400">
              ({filteredEpisodes.length} in Season {selectedSeason})
            </span>
          </h3>
        </div>

        {totalSeasons > 1 && (
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-neutral-400 font-medium">Season:</span>
            <select
              value={selectedSeason}
              onChange={e => {
                const newSeason = Number(e.target.value);
                setSelectedSeason(newSeason);
                const targetEpisodes = episodes.filter(ep => (ep.season_number || 1) === newSeason);
                const firstEpOfSeason = targetEpisodes.length > 0
                  ? targetEpisodes[0]
                  : media
                    ? generateSeasonEpisodes(media, newSeason)[0]
                    : {
                        id: `s${newSeason}-ep-1`,
                        episode_number: 1,
                        season_number: newSeason,
                        title: 'Episode 1',
                        duration: '45m',
                        overview: `Season ${newSeason}, Episode 1`,
                        still_path: undefined,
                      };
                onSelectEpisode(firstEpOfSeason);
              }}
              className="bg-neutral-800 border border-white/10 text-white rounded-lg px-2.5 py-1 text-xs focus:ring-1 focus:ring-red-500 focus:outline-none cursor-pointer"
            >
              {Array.from({ length: totalSeasons }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {getSeasonDisplayName(String(media?.id || ''), i + 1)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Episodes Grid / List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
        {filteredEpisodes.map(ep => {
          const isSelected =
            ep.id === currentEpisode.id ||
            (ep.episode_number === currentEpisode.episode_number &&
              (ep.season_number || 1) === (currentEpisode.season_number || 1));
          return (
            <button
              key={ep.id}
              onClick={() => onSelectEpisode(ep)}
              className={`flex items-center gap-3 p-2.5 rounded-xl text-left transition-all border ${
                isSelected
                  ? 'bg-red-600/15 border-red-500 text-white shadow-lg shadow-red-600/10'
                  : 'bg-white/5 border-white/5 text-neutral-300 hover:bg-white/10 hover:border-white/10'
              }`}
            >
              {/* Thumbnail / Number badge with guaranteed image */}
              <div className="relative w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden bg-neutral-800 flex items-center justify-center font-bold text-xs text-neutral-400">
                <img
                  src={ep.still_path || media?.backdrop_path || media?.poster_path || 'https://image.tmdb.org/t/p/w500/56v2KjBlU4XaOv9rVYEQypROD7P.jpg'}
                  alt={ep.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (media?.backdrop_path && target.src !== media.backdrop_path) {
                      target.src = media.backdrop_path;
                    } else if (media?.poster_path && target.src !== media.poster_path) {
                      target.src = media.poster_path;
                    }
                  }}
                />
                {/* Visual badge overlay */}
                {(!ep.still_path || ep.still_path === media?.backdrop_path || ep.still_path === media?.poster_path) && !isSelected && (
                  <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                    <span className="text-[10px] font-black text-white/90 drop-shadow">EP {ep.episode_number}</span>
                  </div>
                )}
                {isSelected && (
                  <div className="absolute inset-0 bg-red-600/80 flex items-center justify-center">
                    <Play className="w-5 h-5 text-white fill-current" />
                  </div>
                )}
              </div>

              {/* Episode Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className={`text-[11px] font-bold ${isSelected ? 'text-red-400' : 'text-neutral-400'}`}>
                    EP {ep.episode_number}
                    {ep.absolute_episode_number && ep.absolute_episode_number !== ep.episode_number
                      ? ` (#${ep.absolute_episode_number})`
                      : ''}
                  </span>
                  {ep.duration && (
                    <span className="text-[10px] text-neutral-500 font-medium">{ep.duration}</span>
                  )}
                </div>
                <h4 className="text-xs font-semibold truncate text-white mt-0.5">
                  {ep.title}
                </h4>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

