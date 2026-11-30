import { Episode, MediaItem } from '@/types';

// Exact season breakdown for all curated TV series, Anime, and Cartoons
// Format: [season1_count, season2_count, season3_count, ...]
export const SERIES_SEASON_CONFIG: Record<string, { seasonCounts: number[]; defaultDuration: string; titlePrefix?: string }> = {
  // Hollywood & International TV Shows
  'tv-66732': { seasonCounts: [8, 9, 8, 9], defaultDuration: '55m', titlePrefix: 'Chapter' }, // Stranger Things (S1:8, S2:9, S3:8, S4:9)
  'tv-1396': { seasonCounts: [7, 13, 13, 13, 16], defaultDuration: '47m' }, // Breaking Bad
  'tv-1399': { seasonCounts: [10, 10, 10, 10, 10, 10, 7, 6], defaultDuration: '58m' }, // Game of Thrones
  'tv-100088': { seasonCounts: [9, 7], defaultDuration: '60m' }, // The Last of Us
  'tv-76479': { seasonCounts: [8, 8, 8, 8], defaultDuration: '60m' }, // The Boys
  'tv-84958': { seasonCounts: [6, 6], defaultDuration: '50m' }, // Loki

  // Indian Prestige Series
  'tv-84105': { seasonCounts: [9, 10, 10], defaultDuration: '55m' }, // Mirzapur
  'tv-93352': { seasonCounts: [10, 9, 7], defaultDuration: '50m' }, // The Family Man
  'tv-79352': { seasonCounts: [8, 8], defaultDuration: '50m' }, // Sacred Games
  'tv-101352': { seasonCounts: [8, 8, 8, 8], defaultDuration: '38m' }, // Panchayat
  'tv-111188': { seasonCounts: [10], defaultDuration: '50m' }, // Scam 1992
  'tv-132117': { seasonCounts: [8], defaultDuration: '55m' }, // Farzi

  // Anime
  'anime-38000': { seasonCounts: [26, 18, 11, 8], defaultDuration: '24m' }, // Demon Slayer
  'anime-5114': { seasonCounts: [64], defaultDuration: '24m' }, // Fullmetal Alchemist: Brotherhood
  'anime-16498': { seasonCounts: [25, 12, 22, 30], defaultDuration: '24m' }, // Attack on Titan
  'anime-21': { seasonCounts: [61, 16, 15, 13, 13, 22, 33, 35, 73, 45, 26, 14, 100, 58, 62, 50, 118, 32, 14, 195], defaultDuration: '24m' }, // One Piece
  'anime-40748': { seasonCounts: [24, 23], defaultDuration: '24m' }, // Jujutsu Kaisen
  'anime-52299': { seasonCounts: [12, 13], defaultDuration: '24m' }, // Solo Leveling
  'anime-1535': { seasonCounts: [37], defaultDuration: '23m' }, // Death Note
  'anime-1735': { seasonCounts: [32, 21, 18, 17, 24, 31, 8, 24, 21, 25, 21, 33, 20, 25, 28, 13, 11, 21, 20, 21], defaultDuration: '23m' }, // Naruto Shippuden
  'anime-44511': { seasonCounts: [12], defaultDuration: '24m' }, // Chainsaw Man

  // Cartoons
  'cartoon-60625': { seasonCounts: [11, 10, 10, 10, 10, 10, 10], defaultDuration: '22m' }, // Rick and Morty
  'cartoon-246': { seasonCounts: [20, 20, 21], defaultDuration: '24m' }, // Avatar: The Last Airbender
  'cartoon-94605': { seasonCounts: [9, 9], defaultDuration: '42m' }, // Arcane
  'cartoon-40075': { seasonCounts: [20, 20], defaultDuration: '22m' }, // Gravity Falls
  'cartoon-15260': { seasonCounts: [26, 26, 26, 26, 52, 43, 38, 14, 14, 13], defaultDuration: '12m' }, // Adventure Time
  'cartoon-2098': { seasonCounts: [60, 10, 10, 5], defaultDuration: '22m' }, // Batman: TAS
  'cartoon-888': { seasonCounts: [13, 14, 14, 11, 13], defaultDuration: '22m' }, // Spider-Man
  'cartoon-387': { seasonCounts: [41, 36, 37, 33, 39, 34, 35, 26, 42, 71], defaultDuration: '11m' }, // SpongeBob
  'cartoon-117736': { seasonCounts: [13, 13, 13], defaultDuration: '22m' }, // The Legend of Hanuman
  'cartoon-88393': { seasonCounts: [26, 26, 26], defaultDuration: '15m' }, // Chhota Bheem
};

// In-memory cache for fetched TVMaze episodes
const episodesCache = new Map<string, Episode[]>();

/**
 * Get exact episode count for a series and season
 */
export function getSeasonEpisodeCount(seriesId: string, seasonNumber: number): number {
  const config = SERIES_SEASON_CONFIG[seriesId];
  if (config && config.seasonCounts[seasonNumber - 1]) {
    return config.seasonCounts[seasonNumber - 1];
  }
  // Standard season length default based on type
  if (seriesId.startsWith('anime-')) return 12;
  if (seriesId.startsWith('cartoon-')) return 13;
  return 10;
}

/**
 * Get default duration for a series
 */
export function getSeriesDefaultDuration(seriesId: string, fallback?: string): string {
  const config = SERIES_SEASON_CONFIG[seriesId];
  if (config) return config.defaultDuration;
  if (fallback) return fallback;
  if (seriesId.startsWith('anime-')) return '24m';
  if (seriesId.startsWith('cartoon-')) return '15m';
  return '50m';
}

/**
 * Generate accurate fallback episodes for a season when offline/API fails
 */
export function generateSeasonEpisodes(media: MediaItem, seasonNumber: number): Episode[] {
  const mediaIdStr = String(media.id);
  const count = getSeasonEpisodeCount(mediaIdStr, seasonNumber);
  const duration = getSeriesDefaultDuration(mediaIdStr, media.duration);
  const config = SERIES_SEASON_CONFIG[mediaIdStr];
  const prefix = config?.titlePrefix || 'Episode';

  return Array.from({ length: count }, (_, i) => ({
    id: `${mediaIdStr}-s${seasonNumber}-ep-${i + 1}`,
    episode_number: i + 1,
    season_number: seasonNumber,
    title: `${prefix} ${i + 1}`,
    duration: duration,
    overview: `${media.title} - Season ${seasonNumber}, Episode ${i + 1}`,
    still_path: media.backdrop_path || media.poster_path,
  }));
}

// Custom search queries or TVMaze show IDs for shows that need specific disambiguation
const TVMAZE_QUERY_OVERRIDES: Record<string, string> = {
  'anime-38000': 'Demon Slayer',
  'cartoon-246': 'id:555', // Avatar: The Last Airbender (2005)
  'anime-21': 'id:1505', // One Piece (1999)
  'cartoon-888': 'id:1611', // Spider-Man: The Animated Series (1994)
};

/**
 * Fetch full real episode list across all seasons from TVMaze (100% free, no API key required)
 */
export async function fetchSeriesEpisodesFromAPI(media: MediaItem): Promise<Episode[]> {
  const cacheKey = String(media.id);
  if (episodesCache.has(cacheKey)) {
    return episodesCache.get(cacheKey)!;
  }

  // Clean search title: remove parentheticals like "(Shingeki no Kyojin)"
  const cleanTitle = media.title.replace(/\s*\([^)]*\)/g, '').trim();
  const override = TVMAZE_QUERY_OVERRIDES[cacheKey];
  const url = override && override.startsWith('id:')
    ? `https://api.tvmaze.com/shows/${override.replace('id:', '')}/episodes`
    : `https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(override || cleanTitle)}&embed=episodes`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 }, // Cache on edge for 24 hours
    });

    if (res.ok) {
      const data = await res.json();
      const rawEpisodes = Array.isArray(data) ? data : data?._embedded?.episodes;

      if (Array.isArray(rawEpisodes) && rawEpisodes.length > 0) {
        const episodes: Episode[] = rawEpisodes.map((ep: any) => ({
          id: `${cacheKey}-s${ep.season}-ep-${ep.number}`,
          episode_number: ep.number,
          season_number: ep.season,
          title: ep.name || `Episode ${ep.number}`,
          overview: ep.summary ? ep.summary.replace(/<[^>]*>/g, '').trim() : `${media.title} - Season ${ep.season}, Episode ${ep.number}`,
          duration: ep.runtime ? `${ep.runtime}m` : getSeriesDefaultDuration(cacheKey, media.duration),
          still_path: ep.image?.original || ep.image?.medium || media.backdrop_path || media.poster_path,
        }));

        episodesCache.set(cacheKey, episodes);
        return episodes;
      }
    }
  } catch (err) {
    console.warn(`[StreamVerse] TVMaze fetch failed for "${cleanTitle}", using high-fidelity fallback:`, err);
  }

  // Fallback: Generate accurate episodes for all seasons using SERIES_SEASON_CONFIG
  const totalSeasons = media.seasons_count || 1;
  const allEpisodes: Episode[] = [];

  for (let s = 1; s <= totalSeasons; s++) {
    allEpisodes.push(...generateSeasonEpisodes(media, s));
  }

  episodesCache.set(cacheKey, allEpisodes);
  return allEpisodes;
}
