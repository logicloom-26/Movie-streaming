export type MediaType = 'movie' | 'tv' | 'kdrama' | 'anime' | 'cartoon';

export interface Episode {
  id: number | string;
  episode_number: number;
  season_number?: number;
  absolute_episode_number?: number;
  title: string;
  overview?: string;
  still_path?: string;
  duration?: string;
  stream_url?: string;
}

export interface MediaItem {
  id: string | number;
  tmdb_id?: string | number;
  title: string;
  original_title?: string;
  type: MediaType;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date: string;
  vote_average: number;
  genres: string[];
  duration?: string;
  episodes_count?: number;
  seasons_count?: number;
  status?: string;
  quality?: string;
  sub_or_dub?: 'sub' | 'dub' | 'both';
  mcu_phase?: 'Phase 1' | 'Phase 2' | 'Phase 3' | 'Phase 4' | 'Phase 5' | 'Multiverse';
  episodes?: Episode[];
  stream_url?: string; // Direct HLS or mp4 sample stream
  trailer_url?: string;
  hindi_youtube_id?: string; // Official full-length Hindi dubbed YouTube embed ID
}

export interface WatchHistoryItem {
  id: string | number;
  media: MediaItem;
  season?: number;
  episode?: number;
  progressSeconds: number;
  durationSeconds: number;
  updatedAt: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarColor?: string;
  createdAt: number;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

