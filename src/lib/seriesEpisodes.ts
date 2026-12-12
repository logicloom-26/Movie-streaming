import { Episode, MediaItem } from '@/types';

// Exact season breakdown for all curated TV series, Anime, and Cartoons
// Format: [season1_count, season2_count, season3_count, ...]
export const SERIES_SEASON_CONFIG: Record<
  string,
  {
    seasonCounts: number[];
    defaultDuration: string;
    titlePrefix?: string;
    seasonNames?: string[];
  }
> = {
  // Hollywood & International TV Shows
  'tv-66732': { seasonCounts: [8, 9, 8, 9], defaultDuration: '55m', titlePrefix: 'Chapter' }, // Stranger Things (S1:8, S2:9, S3:8, S4:9)
  'tv-1396': { seasonCounts: [7, 13, 13, 13, 16], defaultDuration: '47m' }, // Breaking Bad
  'tv-1399': { seasonCounts: [10, 10, 10, 10, 10, 10, 7, 6], defaultDuration: '58m' }, // Game of Thrones
  'tv-100088': { seasonCounts: [9, 7], defaultDuration: '60m' }, // The Last of Us
  'tv-76479': { seasonCounts: [8, 8, 8, 8], defaultDuration: '60m' }, // The Boys
  'tv-84958': { seasonCounts: [6, 6], defaultDuration: '50m' }, // Loki
  // Marvel Cinematic Universe Series (Phase 4 & Phase 5)
  'tv-85271': { seasonCounts: [9], defaultDuration: '36m' }, // WandaVision
  'tv-88396': { seasonCounts: [6], defaultDuration: '50m' }, // The Falcon and the Winter Soldier
  'tv-91363': { seasonCounts: [9, 9, 8], defaultDuration: '31m' }, // What If...?
  'tv-88329': { seasonCounts: [6], defaultDuration: '48m' }, // Hawkeye
  'tv-92749': { seasonCounts: [6], defaultDuration: '50m' }, // Moon Knight
  'tv-92782': { seasonCounts: [6], defaultDuration: '46m' }, // Ms. Marvel
  'tv-92783': { seasonCounts: [9], defaultDuration: '33m' }, // She-Hulk: Attorney at Law
  'tv-114472': { seasonCounts: [6], defaultDuration: '44m' }, // Secret Invasion
  'tv-122226': { seasonCounts: [5], defaultDuration: '41m' }, // Echo
  'tv-138501': { seasonCounts: [9], defaultDuration: '40m' }, // Agatha All Along
  'tv-202555': { seasonCounts: [9], defaultDuration: '48m' }, // Daredevil: Born Again

  // Indian Prestige Series
  'tv-84105': { seasonCounts: [9, 10, 10], defaultDuration: '55m' }, // Mirzapur
  'tv-93352': { seasonCounts: [10, 9, 7], defaultDuration: '50m' }, // The Family Man
  'tv-79352': { seasonCounts: [8, 8], defaultDuration: '50m' }, // Sacred Games
  'tv-101352': { seasonCounts: [8, 8, 8, 8], defaultDuration: '38m' }, // Panchayat
  'tv-111188': { seasonCounts: [10], defaultDuration: '50m' }, // Scam 1992
  'tv-132117': { seasonCounts: [8], defaultDuration: '55m' }, // Farzi

  // K-Dramas (Complete Series)
  'kdrama-93405': { seasonCounts: [9, 7, 6], defaultDuration: '60m' }, // Squid Game
  'kdrama-99966': { seasonCounts: [12], defaultDuration: '66m' }, // All of Us Are Dead
  'kdrama-136283': { seasonCounts: [16], defaultDuration: '50m' }, // The Glory
  'kdrama-94796': { seasonCounts: [16], defaultDuration: '85m' }, // Crash Landing on You
  'kdrama-117376': { seasonCounts: [20], defaultDuration: '85m' }, // Vincenzo
  'kdrama-154825': { seasonCounts: [12], defaultDuration: '65m' }, // Business Proposal
  'kdrama-96648': { seasonCounts: [10, 8, 8], defaultDuration: '52m' }, // Sweet Home
  'kdrama-70593': { seasonCounts: [6, 6], defaultDuration: '55m' }, // Kingdom
  'kdrama-131927': { seasonCounts: [8], defaultDuration: '52m' }, // My Name
  'kdrama-135157': { seasonCounts: [20, 10], defaultDuration: '78m' }, // Alchemy of Souls
  'kdrama-96162': { seasonCounts: [16], defaultDuration: '70m' }, // Itaewon Class
  'kdrama-215720': { seasonCounts: [16], defaultDuration: '80m' }, // Queen of Tears
  'kdrama-256226': { seasonCounts: [12], defaultDuration: '64m' }, // Dear X

  // Anime (real per-episode lengths verified via AniList, without TV commercial slots)
  'anime-38000': { seasonCounts: [26, 18, 11, 8], defaultDuration: '24m' }, // Demon Slayer
  'anime-5114': { seasonCounts: [64], defaultDuration: '25m' }, // Fullmetal Alchemist: Brotherhood
  'anime-16498': { seasonCounts: [25, 12, 22, 30], defaultDuration: '24m' }, // Attack on Titan
  'anime-21': {
    seasonCounts: [61, 16, 15, 38, 13, 52, 33, 35, 73, 45, 26, 14, 35, 60, 58, 51, 121, 36, 109, 197, 67],
    seasonNames: [
      'East Blue',
      'Grand Line',
      'Drum Island',
      'Alabasta',
      'TV Original',
      'Skypiea',
      'Long Ring Long Land',
      'Water Seven',
      'Enies Lobby',
      'Thriller Bark',
      'Sabaody Archipelago',
      'Amazon Lily',
      'Impel Down',
      'Marineford',
      'Fish-Man Island',
      'Punk Hazard',
      'Dressrosa',
      'Zou',
      'Whole Cake Island',
      'Wano Country',
      'Egghead Island',
      'Elbaph',
    ],
    defaultDuration: '24m',
  }, // One Piece (exact 22 story arc seasons)
  'anime-40748': { seasonCounts: [24, 23], defaultDuration: '24m' }, // Jujutsu Kaisen
  'anime-52299': { seasonCounts: [12, 13], defaultDuration: '24m' }, // Solo Leveling
  'anime-1535': { seasonCounts: [37], defaultDuration: '23m' }, // Death Note
  'anime-1735': {
    seasonCounts: [32, 21, 18, 17, 24, 31, 8, 24, 21, 25, 21, 33, 20, 25, 28, 13, 11, 21, 20, 21, 79],
    defaultDuration: '23m',
  }, // Naruto Shippuden (500 eps across 21 seasons)
  'anime-44511': { seasonCounts: [12], defaultDuration: '25m' }, // Chainsaw Man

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
 * Get display label for a season (includes story arc name if configured, e.g. One Piece)
 */
export function getSeasonDisplayName(seriesId: string, seasonNumber: number): string {
  const arcName = SERIES_SEASON_CONFIG[seriesId]?.seasonNames?.[seasonNumber - 1];
  return arcName ? `Season ${seasonNumber}: ${arcName}` : `Season ${seasonNumber}`;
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

  let absoluteOffset = 0;
  if (config?.seasonCounts && (mediaIdStr === 'anime-21' || mediaIdStr === 'anime-1735')) {
    for (let s = 0; s < seasonNumber - 1 && s < config.seasonCounts.length; s++) {
      absoluteOffset += config.seasonCounts[s];
    }
  }

  return Array.from({ length: count }, (_, i) => ({
    id: `${mediaIdStr}-s${seasonNumber}-ep-${i + 1}`,
    episode_number: i + 1,
    season_number: seasonNumber,
    ...(absoluteOffset > 0 || mediaIdStr === 'anime-21' || mediaIdStr === 'anime-1735'
      ? { absolute_episode_number: absoluteOffset + i + 1 }
      : {}),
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
  'kdrama-93405': 'id:43687', // Squid Game
  'kdrama-99966': 'id:47199', // All of Us Are Dead
  'kdrama-136283': 'id:65502', // The Glory
  'kdrama-94796': 'id:42756', // Crash Landing on You
  'kdrama-117376': 'id:52656', // Vincenzo
  'kdrama-154825': 'id:59755', // Business Proposal
  'kdrama-96648': 'id:46570', // Sweet Home
  'kdrama-70593': 'id:26153', // Kingdom (2019 Korean)
  'kdrama-131927': 'id:57415', // My Name
  'kdrama-135157': 'id:62248', // Alchemy of Souls
  'kdrama-96162': 'id:45540', // Itaewon Class
  'kdrama-215720': 'id:67633', // Queen of Tears
  'kdrama-256226': 'id:86342', // Dear X
  // Marvel MCU Series
  'tv-85271': 'id:41748', // WandaVision
  'tv-88396': 'id:41749', // The Falcon and the Winter Soldier
  'tv-91363': 'id:41750', // What If...?
  'tv-88329': 'id:43102', // Hawkeye
  'tv-92749': 'id:43518', // Moon Knight
  'tv-92782': 'id:43519', // Ms. Marvel
  'tv-92783': 'id:43517', // She-Hulk: Attorney at Law
  'tv-114472': 'id:52352', // Secret Invasion
  'tv-122226': 'id:58950', // Echo
  'tv-138501': 'id:58948', // Agatha All Along
  'tv-202555': 'id:63234', // Daredevil: Born Again
};

/**
 * Fetch exact per-episode anime runtime (minutes) from AniList GraphQL when not configured locally
 */
async function fetchAniListDurationMinutes(malId: number): Promise<number | null> {
  if (!Number.isFinite(malId) || malId <= 0) return null;
  try {
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'query ($idMal: Int) { Media(idMal: $idMal, type: ANIME) { duration } }',
        variables: { idMal: malId },
      }),
      next: { revalidate: 86400 },
    });
    if (res.ok) {
      const json = await res.json();
      const dur = json?.data?.Media?.duration;
      if (typeof dur === 'number' && dur > 0) return dur;
    }
  } catch {}
  return null;
}

/**
 * Normalize TVMaze broadcast slot runtimes (e.g. 30m/60m commercial TV blocks) into real episode lengths
 */
function normalizeEpisodeDuration(
  rawRuntime: number | null | undefined,
  seriesId: string,
  isAnime: boolean,
  aniListMinutes: number | null,
  fallbackDuration?: string
): string {
  const realDefault = aniListMinutes
    ? `${aniListMinutes}m`
    : getSeriesDefaultDuration(seriesId, fallbackDuration);
  const defaultMin = parseInt(realDefault, 10);

  if (!rawRuntime || rawRuntime <= 0) {
    return realDefault;
  }

  // TVMaze reports 30m for standard 22-25m anime/animated TV broadcast slots (with commercials)
  if (rawRuntime === 30 && (isAnime || (defaultMin >= 20 && defaultMin <= 26))) {
    return realDefault;
  }

  // TVMaze reports 60m for 1-hour Japanese TV special broadcast slots (~48m actual video)
  if (rawRuntime === 60 && isAnime) {
    return '48m';
  }

  return `${rawRuntime}m`;
}

/**
 * Fetch full real episode list across all seasons from TVMaze (100% free, no API key required)
 */
export async function fetchSeriesEpisodesFromAPI(media: MediaItem): Promise<Episode[]> {
  const cacheKey = String(media.id);
  if (episodesCache.has(cacheKey)) {
    return episodesCache.get(cacheKey)!;
  }

  const isAnime = media.type === 'anime' || cacheKey.startsWith('anime-');
  const needsAniListDuration = isAnime && !SERIES_SEASON_CONFIG[cacheKey];
  const malId = needsAniListDuration ? parseInt(cacheKey.replace('anime-', ''), 10) : 0;

  // Clean search title: remove parentheticals like "(Shingeki no Kyojin)"
  const cleanTitle = media.title.replace(/\s*\([^)]*\)/g, '').trim();
  const override = TVMAZE_QUERY_OVERRIDES[cacheKey];
  const url = override && override.startsWith('id:')
    ? `https://api.tvmaze.com/shows/${override.replace('id:', '')}/episodes`
    : `https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(override || cleanTitle)}&embed=episodes`;

  const aniListMinutesPromise = needsAniListDuration
    ? fetchAniListDurationMinutes(malId)
    : Promise.resolve(null);

  try {
    const [res, aniListMinutes] = await Promise.all([
      fetch(url, { next: { revalidate: 86400 } }),
      aniListMinutesPromise,
    ]);

    if (res.ok) {
      const data = await res.json();
      const rawEpisodes = Array.isArray(data) ? data : data?._embedded?.episodes;

      if (Array.isArray(rawEpisodes) && rawEpisodes.length > 0) {
        const configCounts = SERIES_SEASON_CONFIG[cacheKey]?.seasonCounts;
        const usesYearSeasons = rawEpisodes.some((ep: any) => typeof ep.season === 'number' && ep.season >= 1900);

        let mappedSeasonIdx = 0;
        let mappedEpInSeason = 0;
        let remainingInSeason = configCounts?.[0] ?? 50;

        const episodes: Episode[] = rawEpisodes.map((ep: any, idx: number) => {
          let seasonNum = ep.season || 1;
          let epNum = ep.number || idx + 1;
          let absEpNum: number | undefined;

          if (usesYearSeasons && configCounts && configCounts.length > 0) {
            if (remainingInSeason <= 0) {
              mappedSeasonIdx++;
              mappedEpInSeason = 0;
              remainingInSeason =
                mappedSeasonIdx < configCounts.length
                  ? configCounts[mappedSeasonIdx]
                  : Number.MAX_SAFE_INTEGER;
            }
            mappedEpInSeason++;
            remainingInSeason--;
            seasonNum = mappedSeasonIdx + 1;
            epNum = mappedEpInSeason;
            absEpNum = idx + 1;
          }

          return {
            id: `${cacheKey}-s${seasonNum}-ep-${epNum}`,
            episode_number: epNum,
            season_number: seasonNum,
            ...(absEpNum ? { absolute_episode_number: absEpNum } : {}),
            title: ep.name || `Episode ${epNum}`,
            overview: ep.summary ? ep.summary.replace(/<[^>]*>/g, '').trim() : `${media.title} - Season ${seasonNum}, Episode ${epNum}`,
            duration: normalizeEpisodeDuration(ep.runtime, cacheKey, isAnime, aniListMinutes, media.duration),
            still_path: ep.image?.original || ep.image?.medium || media.backdrop_path || media.poster_path,
          };
        });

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
