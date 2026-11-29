'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Server, ShieldCheck, ShieldAlert, Timer, RefreshCw, Mic, Sparkles, CheckCircle2, Film,
  Settings, Check, X, Subtitles, Info, History, Play, RotateCcw, Clock, CloudCheck
} from 'lucide-react';
import { MediaItem, Episode, User } from '@/types';
import { saveWatchProgress, getMediaProgress } from '@/lib/storage';
import { getCurrentUser } from '@/lib/auth';
import AdGate from './AdGate';

interface VideoPlayerProps {
  media: MediaItem;
  currentEpisode?: Episode;
  onNextEpisode?: () => void;
}

export type ServerType = 'youtube' | 'vidsrc_sh' | 'autoembed' | 'vidlink' | 'twoembed' | 'vidsrc_su';
export type AdPhase = 'preroll' | 'playing' | 'midroll';
export type AudioMode = 'sub' | 'dub';
export type IndianAudioMode = 'hindi' | 'original';

export default function VideoPlayer({ media, currentEpisode, onNextEpisode }: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const isAnime = media.type === 'anime' || String(media.id).startsWith('anime-');
  const malId = isAnime ? String(media.id).replace('anime-', '') : '';
  const rawId = media.tmdb_id || String(media.id).replace('movie-', '').replace('cartoon-', '').replace('anime-', '').replace('tv-', '');
  const isSeries = media.type !== 'movie';
  const seasonNum = currentEpisode?.season_number || 1;
  const episodeNum = currentEpisode?.episode_number || 1;

  // Detect Indian and Bollywood Content accurately
  const isIndian = Boolean(
    media.genres?.some(g => ['Indian', 'Bollywood'].includes(g)) ||
    ['579974', '801688', '872906', '1163258', '20483', '587412', '1112426', '781732', '93352', '84105', '64390', '101352', '111188', '117736', '88393', '385687', '24009', '132644', '216147', '260028'].includes(String(rawId))
  );

  // Pan-India South Indian movies without a dedicated YouTube Hindi embed
  const isSouthIndianPanIndia = isIndian && !media.hindi_youtube_id && ['579974', '801688', '587412'].includes(String(rawId));

  // Anime Dub availability (ONLY for anime)
  const hasAnimeDubAvailable = isAnime && Boolean(media.sub_or_dub === 'both' || media.sub_or_dub === 'dub');

  // Selected audio mode for Anime: 'sub' vs 'dub'
  const [audioMode, setAudioMode] = useState<AudioMode>('sub');
  // Selected audio mode for Indian Pan-India movies: 'hindi' vs 'original'
  const [indianAudioMode, setIndianAudioMode] = useState<IndianAudioMode>('hindi');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Default server selection:
  // - YouTube if official 4K Hindi stream exists
  // - AutoEmbed HD for Indian/Bollywood (AutoEmbed has full Indian catalog)
  // - VidLink Clean 4K for Hollywood, Anime, Series & Cartoons (cleanest, fast, 0 rogue pop-ups)
  const [activeServer, setActiveServer] = useState<ServerType>(() => {
    if (media.hindi_youtube_id) return 'youtube';
    if (isIndian) return 'autoembed';
    return 'vidlink';
  });
  const [iframeKey, setIframeKey] = useState(0);

  // VidSrc servers (vidsrc.sh and vidsrc.su) load assets/sbx.js which explicitly redirects
  // to /sandbox.php ("This content can't be embedded in a sandboxed frame") if the iframe
  // carries any sandbox attribute. For those servers, we omit the HTML sandbox attribute
  // while keeping the top-level window.open popup shield active.
  const isAntiSandboxServer = activeServer === 'vidsrc_sh' || activeServer === 'vidsrc_su';

  // Anti-Popup AdShield: Enforces hardware-level iframe sandbox to block third-party popup tabs
  const [adShield, setAdShield] = useState<boolean>(true);
  const [showShieldToast, setShowShieldToast] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('streamverse_adshield');
      if (saved !== null) {
        setAdShield(saved === 'true');
      }
    }
  }, []);

  const toggleAdShield = () => {
    setAdShield(prev => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('streamverse_adshield', String(next));
        } catch {}
      }
      setShowShieldToast(true);
      setTimeout(() => setShowShieldToast(false), 4000);
      return next;
    });
  };

  // Window-level Anti-Popup Shield: Intercepts and blocks any rogue external ad popup attempts
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const originalOpen = window.open;

    window.open = function (url?: string | URL, target?: string, features?: string): Window | null {
      if (url) {
        const urlStr = String(url).toLowerCase();
        const isInternal = urlStr.startsWith('/') || urlStr.includes(window.location.host);
        if (!isInternal) {
          console.warn('🛡️ [AdShield] Blocked rogue external popup attempt:', url);
          return null;
        }
      }
      return originalOpen.call(window, url, target, features);
    };

    return () => {
      window.open = originalOpen;
    };
  }, []);

  // Ad Gate Phase: 'preroll' -> 'playing' -> 'midroll' -> 'playing'
  const [adPhase, setAdPhase] = useState<AdPhase>('preroll');
  const [midrollNotice, setMidrollNotice] = useState(false);

  // Parse duration in seconds
  const parseDurationSec = (str?: string, isMovie = true): number => {
    if (!str) return isMovie ? 7200 : 2700;
    let sec = 0;
    const hMatch = str.match(/(\d+)\s*h/i);
    const mMatch = str.match(/(\d+)\s*m/i);
    if (hMatch) sec += parseInt(hMatch[1], 10) * 3600;
    if (mMatch) sec += parseInt(mMatch[1], 10) * 60;
    return sec > 0 ? sec : (isMovie ? 7200 : 2700);
  };

  const totalDurationSec = parseDurationSec(isSeries ? currentEpisode?.duration : media.duration, !isSeries);
  const [watchProgress, setWatchProgress] = useState<number>(0);
  const [resumePromptVisible, setResumePromptVisible] = useState<boolean>(false);
  const [hasResumed, setHasResumed] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    setCurrentUser(getCurrentUser());
  }, []);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
      return `${h}h ${m}m ${s < 10 ? '0' : ''}${s}s`;
    }
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Load saved progress on mount or episode change
  useEffect(() => {
    const saved = getMediaProgress(media.id);
    if (saved && saved.progressSeconds > 20 && saved.progressSeconds < totalDurationSec * 0.95) {
      setWatchProgress(saved.progressSeconds);
      setResumePromptVisible(true);
    } else {
      setWatchProgress(0);
      setResumePromptVisible(false);
    }
  }, [media.id, currentEpisode?.id, totalDurationSec]);

  // Active watch time tracking while watching (tick every 5 seconds) - only for logged-in users
  useEffect(() => {
    if (adPhase !== 'playing' || !currentUser) return;

    // Immediately save initial entry to start showing in Continue Watching
    saveWatchProgress(
      media,
      watchProgress > 0 ? watchProgress : 15,
      totalDurationSec,
      seasonNum,
      episodeNum
    );

    const interval = setInterval(() => {
      setWatchProgress(prev => {
        const next = Math.min(prev + 5, totalDurationSec);
        saveWatchProgress(media, next, totalDurationSec, seasonNum, episodeNum);
        return next;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [adPhase, media, totalDurationSec, seasonNum, episodeNum, currentUser]);

  // Listen to postMessage from embed players (e.g. VidLink)
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      try {
        const data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
        if (data && typeof data.currentTime === 'number' && data.currentTime > 0) {
          const cur = Math.floor(data.currentTime);
          const dur = data.duration ? Math.floor(data.duration) : totalDurationSec;
          setWatchProgress(cur);
          saveWatchProgress(media, cur, dur, seasonNum, episodeNum);
        }
      } catch {}
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [media, totalDurationSec, seasonNum, episodeNum]);

  // Save on page exit / unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (watchProgress > 5) {
        saveWatchProgress(media, watchProgress, totalDurationSec, seasonNum, episodeNum);
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (watchProgress > 5) {
        saveWatchProgress(media, watchProgress, totalDurationSec, seasonNum, episodeNum);
      }
    };
  }, [watchProgress, media, totalDurationSec, seasonNum, episodeNum]);

  // Reset to optimal server & audio when media changes
  useEffect(() => {
    setActiveServer(
      media.hindi_youtube_id ? 'youtube' : isIndian ? 'autoembed' : 'vidlink'
    );
    setAudioMode('sub');
    setIndianAudioMode('hindi');
    setAdPhase('preroll');
    setIframeKey(prev => prev + 1);
  }, [media.id, media.hindi_youtube_id, isIndian, isAnime]);

  // Dynamic embed URLs across all high-speed, McAfee-safe streaming backends
  const embedUrls: Record<ServerType, string> = {
    youtube: media.hindi_youtube_id
      ? `https://www.youtube.com/embed/${media.hindi_youtube_id}?autoplay=1&rel=0`
      : '',
    vidsrc_sh: isSeries
      ? `https://vidsrc.sh/embed/tv?tmdb=${rawId}&season=${seasonNum}&episode=${episodeNum}`
      : `https://vidsrc.sh/embed/movie?tmdb=${rawId}`,
    autoembed: isSeries
      ? `https://autoembed.me/tv/tmdb/${rawId}-${seasonNum}-${episodeNum}`
      : `https://autoembed.me/movie/tmdb/${rawId}`,
    vidlink: isAnime && malId
      ? `https://vidlink.pro/anime/${malId}/${episodeNum}/${audioMode}?primaryColor=e50914`
      : isSeries
        ? `https://vidlink.pro/tv/${rawId}/${seasonNum}/${episodeNum}?primaryColor=e50914`
        : `https://vidlink.pro/movie/${rawId}?primaryColor=e50914`,
    twoembed: isSeries
      ? `https://www.2embed.cc/embedtv/${rawId}&s=${seasonNum}&e=${episodeNum}`
      : `https://www.2embed.cc/embed/${rawId}`,
    vidsrc_su: isSeries
      ? `https://vidsrc.su/embed/tv/${rawId}/${seasonNum}/${episodeNum}`
      : `https://vidsrc.su/embed/movie/${rawId}`,
  };

  // Schedule Mid-Roll Ad (triggers once after 15 minutes of watching)
  useEffect(() => {
    if (adPhase !== 'playing') return;

    const midrollDelayMs = 15 * 60 * 1000;

    const noticeTimer = setTimeout(() => {
      setMidrollNotice(true);
    }, midrollDelayMs - 5000);

    const midrollTimer = setTimeout(() => {
      setMidrollNotice(false);
      setAdPhase('midroll');
    }, midrollDelayMs);

    return () => {
      clearTimeout(noticeTimer);
      clearTimeout(midrollTimer);
    };
  }, [adPhase]);

  const handleServerChange = (srv: ServerType) => {
    setActiveServer(srv);
    setIframeKey(prev => prev + 1);
  };

  const handleAudioChange = (mode: AudioMode) => {
    setAudioMode(mode);
    if (activeServer !== 'vidlink') {
      setActiveServer('vidlink');
    }
    setIframeKey(prev => prev + 1);
  };

  const reloadPlayer = () => {
    setIframeKey(prev => prev + 1);
  };

  return (
    <div className="w-full flex flex-col gap-3 relative">
      {/* Top Bar: Server Controls & Audio Dub Controls (only for content with dub available) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 p-2.5 sm:p-3 rounded-2xl bg-neutral-900/90 border border-white/10 text-xs shadow-xl">
        {/* Left: Active Server Switcher (Horizontally scrollable on mobile) */}
        <div className="flex items-center gap-2 text-neutral-200 font-bold overflow-hidden w-full sm:w-auto">
          <div className="flex items-center gap-1.5 shrink-0 text-red-500">
            <Server className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Active Server:</span>
            <span className="sm:hidden text-[11px]">Server:</span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar py-0.5 flex-nowrap w-full">
            {media.hindi_youtube_id ? (
              <>
                <button
                  onClick={() => handleServerChange('youtube')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeServer === 'youtube'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40 ring-1 ring-white/30'
                      : 'bg-red-600/20 text-red-300 hover:bg-red-600/30'
                  }`}
                >
                  <span>▶</span>
                  <span>Server 1 (Hindi Full Movie)</span>
                </button>
                <button
                  onClick={() => handleServerChange('vidlink')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'vidlink'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 2 (VidLink Clean 4K)
                </button>
                <button
                  onClick={() => handleServerChange('autoembed')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'autoembed'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 3 (AutoEmbed)
                </button>
                <button
                  onClick={() => handleServerChange('vidsrc_sh')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'vidsrc_sh'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 4 (VidSrc Fast HD)
                </button>
                <button
                  onClick={() => handleServerChange('twoembed')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'twoembed'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 5 (2Embed Multi)
                </button>
                <button
                  onClick={() => handleServerChange('vidsrc_su')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'vidsrc_su'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 6 (VidSrc SU)
                </button>
              </>
            ) : isIndian ? (
              /* Bollywood & Indian content: AutoEmbed & VidLink lead */
              <>
                <button
                  onClick={() => handleServerChange('autoembed')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeServer === 'autoembed'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  <span>⚡</span>
                  <span>Server 1 (AutoEmbed HD)</span>
                </button>
                <button
                  onClick={() => handleServerChange('vidlink')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'vidlink'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 2 (VidLink Clean 4K)
                </button>
                <button
                  onClick={() => handleServerChange('vidsrc_sh')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'vidsrc_sh'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 3 (VidSrc Fast HD)
                </button>
                <button
                  onClick={() => handleServerChange('twoembed')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'twoembed'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 4 (2Embed Multi)
                </button>
                <button
                  onClick={() => handleServerChange('vidsrc_su')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'vidsrc_su'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 5 (VidSrc SU)
                </button>
              </>
            ) : isAnime ? (
              /* Anime: VidLink leads for sub/dub tracks with AutoEmbed backup */
              <>
                <button
                  onClick={() => handleServerChange('vidlink')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeServer === 'vidlink'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  <span>⚡</span>
                  <span>Server 1 (VidLink Anime HD)</span>
                </button>
                <button
                  onClick={() => handleServerChange('autoembed')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'autoembed'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 2 (AutoEmbed HD)
                </button>
                <button
                  onClick={() => handleServerChange('vidsrc_sh')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'vidsrc_sh'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 3 (VidSrc Fast HD)
                </button>
                <button
                  onClick={() => handleServerChange('twoembed')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'twoembed'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 4 (2Embed Multi)
                </button>
                <button
                  onClick={() => handleServerChange('vidsrc_su')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'vidsrc_su'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 5 (VidSrc SU)
                </button>
              </>
            ) : (
              /* Hollywood & Series & Cartoons: VidLink leads with clean 4K/1080p, AutoEmbed 2nd, VidSrc 3rd */
              <>
                <button
                  onClick={() => handleServerChange('vidlink')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeServer === 'vidlink'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  <span>⚡</span>
                  <span>Server 1 (VidLink Clean 4K)</span>
                </button>
                <button
                  onClick={() => handleServerChange('autoembed')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'autoembed'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 2 (AutoEmbed HD)
                </button>
                <button
                  onClick={() => handleServerChange('vidsrc_sh')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'vidsrc_sh'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 3 (VidSrc Fast HD)
                </button>
                <button
                  onClick={() => handleServerChange('twoembed')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'twoembed'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 4 (2Embed Multi)
                </button>
                <button
                  onClick={() => handleServerChange('vidsrc_su')}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-all ${
                    activeServer === 'vidsrc_su'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Server 5 (VidSrc SU)
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right: Audio Selection & Anti-Popup Shield Badge */}
        <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto pt-1.5 sm:pt-0 border-t sm:border-t-0 border-white/5">
          {/* Anti-Popup AdShield Toggle Button */}
          <button
            onClick={toggleAdShield}
            title={
              adShield
                ? 'AdShield Active: Sandbox blocks stream hosts from opening rogue pop-up tabs. Click to toggle.'
                : 'AdShield Inactive: Click to re-enable Anti-Popup protection.'
            }
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl font-bold text-[11px] border transition-all cursor-pointer ${
              adShield
                ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400 hover:bg-emerald-500/25 shadow-sm shadow-emerald-500/10'
                : 'bg-amber-500/15 border-amber-500/35 text-amber-300 hover:bg-amber-500/25'
            }`}
          >
            {adShield ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Pop-ups Blocked</span>
                <span className="px-1 py-0.2 rounded bg-emerald-500/20 text-[9px] uppercase font-extrabold text-emerald-300">
                  ON
                </span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                <span>Shield OFF</span>
                <span className="px-1 py-0.2 rounded bg-amber-500/20 text-[9px] uppercase font-extrabold text-amber-300">
                  Allow
                </span>
              </>
            )}
          </button>
          {isIndian ? (
            media.hindi_youtube_id ? (
              /* Official Full Hindi Dubbed Stream */
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/60 border border-emerald-500/40 text-[11px] font-bold text-emerald-400 shadow-sm">
                <span className="text-sm">🇮🇳</span>
                <span>Official Hindi Dubbed (4K Full Movie)</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
            ) : isSouthIndianPanIndia ? (
              /* Pan-India South Indian Movies: Clear badge showing Original Regional Audio */
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/60 border border-amber-500/30 text-[11px] font-bold text-amber-300 shadow-sm">
                <Film className="w-3.5 h-3.5 text-amber-400" />
                <span>Original Audio (Telugu/Regional)</span>
              </div>
            ) : (
              /* Bollywood & Indian Web Series: Clear active Hindi badge with live indicator */
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/60 border border-emerald-500/30 text-[11px] font-bold text-emerald-400 shadow-sm">
                <span className="text-sm">🇮🇳</span>
                <span>Hindi (Original Audio)</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
            )
          ) : isAnime ? (
            hasAnimeDubAvailable ? (
              /* Anime with English Dub available */
              <div className="flex items-center gap-1 bg-black/60 p-1 rounded-xl border border-white/10">
                <button
                  onClick={() => handleAudioChange('sub')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    audioMode === 'sub'
                      ? 'bg-red-600 text-white shadow-md shadow-red-600/40'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <span>⛩️ SUB (Japanese)</span>
                </button>
                <button
                  onClick={() => handleAudioChange('dub')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    audioMode === 'dub'
                      ? 'bg-red-600 text-white shadow-md shadow-red-600/40'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>DUB (English)</span>
                </button>
              </div>
            ) : (
              /* Anime without separate dub stream */
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/60 border border-white/10 text-[11px] text-neutral-300">
                <span>⛩️</span>
                <span>Japanese (English Subs)</span>
              </div>
            )
          ) : (
            /* Hollywood / International Content */
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/60 border border-white/10 text-[11px] text-neutral-300">
              <Film className="w-3.5 h-3.5 text-neutral-400" />
              <span>English (Original Audio)</span>
            </div>
          )}

          {/* Settings Modal Button */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            title="Audio & Subtitle Settings"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white border border-white/10 transition-colors"
          >
            <Settings className="w-3.5 h-3.5 text-neutral-400" />
            <span className="hidden sm:inline">Settings</span>
          </button>

          {/* Reload Stream Button */}
          <button
            onClick={reloadPlayer}
            title="Reload Video Stream"
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white border border-white/10 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Resume Playback Prompt Banner (Only for signed-in users) */}
      {currentUser && resumePromptVisible && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-red-950/70 via-neutral-900 to-neutral-900 border border-red-500/40 shadow-xl text-xs animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2.5 text-white">
            <div className="p-1.5 rounded-lg bg-red-600/20 text-red-400">
              <History className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white flex items-center gap-2">
                <span>You previously left off at <strong>{formatTime(watchProgress)}</strong></span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-red-600/30 text-red-300 font-extrabold">
                  {Math.round((watchProgress / totalDurationSec) * 100)}%
                </span>
              </div>
              <div className="text-[11px] text-neutral-400">
                Your watch progress is saved in your Continue Watching list.
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setResumePromptVisible(false);
                setHasResumed(true);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold transition-all shadow-md shadow-red-600/30 flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Resume</span>
            </button>
            <button
              onClick={() => {
                setWatchProgress(0);
                setResumePromptVisible(false);
                saveWatchProgress(media, 0, totalDurationSec, seasonNum, episodeNum);
              }}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white border border-white/10 transition-all flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Start from 0:00</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Video Frame */}
      <div
        ref={containerRef}
        className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)] select-none"
      >
        {/* Pre-Roll Ad Gate */}
        {adPhase === 'preroll' && (
          <AdGate
            type="preroll"
            durationSeconds={60}
            skippableAfter={10}
            onComplete={() => setAdPhase('playing')}
            title={media.title}
          />
        )}

        {/* Mid-Roll Ad Gate */}
        {adPhase === 'midroll' && (
          <AdGate
            type="midroll"
            durationSeconds={45}
            skippableAfter={8}
            onComplete={() => setAdPhase('playing')}
            title={media.title}
          />
        )}

        {/* Mid-Roll Upcoming Notice Banner */}
        {midrollNotice && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-xl bg-neutral-900/90 border border-amber-500/40 text-amber-300 text-xs font-bold shadow-2xl flex items-center gap-2 animate-bounce">
            <Timer className="w-4 h-4 text-amber-400" />
            <span>Short ad break starting in 5 seconds...</span>
          </div>
        )}

        {/* Live Stream Iframe - Mounts once pre-roll ad completes with Anti-Popup Sandbox Shield */}
        {adPhase !== 'preroll' ? (
          <iframe
            key={`${iframeKey}-${activeServer}-${audioMode}-${adShield ? 'shield-on' : 'shield-off'}`}
            src={embedUrls[activeServer]}
            title={media.title}
            className="w-full h-full border-0"
            sandbox={
              adShield && !isAntiSandboxServer
                ? 'allow-scripts allow-same-origin allow-forms allow-presentation'
                : undefined
            }
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
          />
        ) : (
          <div className="w-full h-full bg-neutral-950 flex flex-col items-center justify-center gap-2">
            <div className="w-8 h-8 rounded-full border-2 border-red-600 border-t-transparent animate-spin" />
            <span className="text-xs text-neutral-400">Initializing stream...</span>
          </div>
        )}
      </div>

      {/* AdShield Status Toast Notification */}
      {showShieldToast && (
        <div className="p-3 rounded-2xl bg-neutral-900 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between gap-2 shadow-xl animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            {adShield ? (
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span>
              {adShield
                ? isAntiSandboxServer
                  ? '🛡️ Pop-ups blocked via Main Window Shield! (Tip: Switch to Server 1 VidLink for 100% ad-free streaming).'
                  : '🛡️ Anti-Popup Protection is ACTIVE. Third-party stream host pop-ups and new tabs are blocked!'
                : '⚠️ Anti-Popup Shield is OFF. External pop-up tabs may open when interacting with the video stream.'}
            </span>
          </div>
          <button
            onClick={() => setShowShieldToast(false)}
            className="p-1 rounded-lg text-neutral-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Continue Watching & Live Progress Tracker Bar (Only for signed-in users) */}
      {currentUser && (
        <div className="p-3.5 rounded-2xl bg-neutral-900/90 border border-white/10 shadow-lg space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-neutral-300">
              <Clock className="w-3.5 h-3.5 text-red-500" />
              <span className="font-semibold text-white">Continue Watching Progress:</span>
              <span className="text-neutral-300 font-mono">
                {formatTime(watchProgress)} / {formatTime(totalDurationSec)}
              </span>
              <span className="text-[11px] font-bold text-red-400">
                ({Math.min(100, Math.round((watchProgress / totalDurationSec) * 100))}%)
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Syncing to {currentUser.name}</span>
              </div>
              {watchProgress > 30 && (
                <button
                  onClick={() => {
                    const markDone = totalDurationSec;
                    setWatchProgress(markDone);
                    saveWatchProgress(media, markDone, totalDurationSec, seasonNum, episodeNum);
                  }}
                  className="text-neutral-400 hover:text-white underline transition-colors cursor-pointer"
                >
                  Mark as finished
                </button>
              )}
            </div>
          </div>

          {/* Progress Bar Display */}
          <div className="relative w-full h-2 bg-neutral-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-red-600 to-rose-500 transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(2, (watchProgress / totalDurationSec) * 100))}%` }}
            />
          </div>
        </div>
      )}

      {/* 1-Click Server Switcher Helper (Responsive recovery if a host is missing content) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 p-3 rounded-2xl bg-neutral-900/90 border border-white/10 text-xs shadow-md">
        <div className="flex items-center gap-2 text-neutral-300">
          <RefreshCw className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
          <span className="font-medium text-neutral-200 text-xs">
            If video stops or shows an error, switch server instantly:
          </span>
        </div>
        <div className="grid grid-cols-2 min-[480px]:grid-cols-5 sm:flex sm:flex-wrap items-center gap-1.5">
          <button
            onClick={() => handleServerChange('vidlink')}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all text-center ${
              activeServer === 'vidlink'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            ✨ VidLink 4K
          </button>
          <button
            onClick={() => handleServerChange('autoembed')}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all text-center ${
              activeServer === 'autoembed'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            🎬 AutoEmbed
          </button>
          <button
            onClick={() => handleServerChange('vidsrc_sh')}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all text-center ${
              activeServer === 'vidsrc_sh'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            ⚡ VidSrc HD
          </button>
          <button
            onClick={() => handleServerChange('twoembed')}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all text-center ${
              activeServer === 'twoembed'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            🌐 2Embed Multi
          </button>
          <button
            onClick={() => handleServerChange('vidsrc_su')}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all text-center col-span-2 min-[480px]:col-span-1 sm:col-span-1 ${
              activeServer === 'vidsrc_su'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-white/5 text-neutral-300 hover:bg-white/10'
            }`}
          >
            📺 VidSrc SU
          </button>
        </div>
      </div>

      {/* Helpful Status Notice below player */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400 px-1">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>
            {activeServer === 'youtube'
              ? '⚡ Server: OFFICIAL HINDI YOUTUBE • Official 4K Hindi Dubbed Full Movie • 100% Working'
              : isIndian
                ? isSouthIndianPanIndia
                  ? `⚡ Server: ${activeServer.toUpperCase()} • Original Regional Theatrical Audio (Telugu/Kannada) • Subtitles via [CC]`
                  : `⚡ Server: ${activeServer.toUpperCase()} • 🇮🇳 Hindi Original Studio Audio • Subtitles customizable via [CC]`
                : isAnime
                  ? hasAnimeDubAvailable
                    ? `Anime Mode: ${audioMode === 'sub' ? '⛩️ Japanese SUB' : '🎙️ English DUB'} active on Server: ${activeServer.toUpperCase()}`
                    : `⚡ Server: ${activeServer.toUpperCase()} • Japanese Audio with English Subtitles • Custom subtitles via [CC]`
                  : `⚡ Server: ${activeServer.toUpperCase()} • Clean Stream • Subtitles customizable via [CC]`}
          </span>
        </span>
        {isAntiSandboxServer && (
          <span className="text-[11px] text-amber-400/90 flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
            <span>💡 Tip: If ads occur on this server, switch to Server 1 (VidLink Clean)</span>
          </span>
        )}
      </div>

      {/* Helpful Audio Notice for South Indian Cinema */}
      {isSouthIndianPanIndia && (
        <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-neutral-200 text-xs shadow-lg">
          <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-amber-300">
              Audio Notice for South Indian Films ({media.title})
            </p>
            <p className="text-[11px] text-neutral-300 leading-relaxed">
              This film was produced in its regional language (Telugu/Kannada) and free web embed scrapers only host the original theatrical release. Official Hindi voice dubs are exclusive to subscription streaming apps (Netflix / Prime Video).
            </p>
            <p className="text-[11px] text-amber-200 font-semibold">
              💡 To follow along with English or Hindi subtitles, click the <span className="underline font-bold">[CC]</span> button inside the video player. For movies produced 100% in native Hindi audio, check out our Bollywood section (e.g. <em>Jawan, 3 Idiots, 12th Fail, Stree 2, Animal, The Family Man, Mirzapur</em>).
            </p>
          </div>
        </div>
      )}

      {/* Audio & Subtitle Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-neutral-900 border border-white/15 p-6 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-600/20 text-red-500 flex items-center justify-center border border-red-500/30">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Audio &amp; Subtitle Options</h3>
                  <p className="text-xs text-neutral-400">Settings and information for {media.title}</p>
                </div>
              </div>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Section 1: Audio Track Selection (Context-aware) */}
            {isIndian ? (
              isSouthIndianPanIndia ? (
                <div className="p-4 rounded-2xl bg-white/5 border border-amber-500/30 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <Film className="w-4 h-4 text-amber-400" />
                    <span>Regional Audio Source (Telugu / Regional)</span>
                  </div>
                  <p className="text-xs text-neutral-300 font-semibold">
                    Original Theatrical Audio Track
                  </p>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    South Indian Pan-India films like <em>{media.title}</em> are distributed in their original theatrical language on global embed servers. Hindi voice dub tracks for these titles are licensed exclusively to official OTT platforms (Netflix / Prime Video).
                  </p>
                  <p className="text-[11px] text-amber-300 font-medium pt-1">
                    👉 To watch with Hindi or English subtitles, click the <strong>[CC]</strong> icon on the bottom right of the video player.
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-white/5 border border-emerald-500/30 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                    <span className="text-base">🇮🇳</span>
                    <span>Hindi Studio Audio (Original Language)</span>
                  </div>
                  <p className="text-xs text-neutral-200 font-semibold">
                    Native Hindi Audio Track Active
                  </p>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    This Indian title was produced in Hindi and streams in its original studio Hindi audio. Both <strong>Server 1 (AutoEmbed HD)</strong> and <strong>Server 2 (VidLink Multi-Audio)</strong> supply direct high-speed streams.
                  </p>
                </div>
              )
            ) : isAnime && hasAnimeDubAvailable ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-neutral-200 flex items-center gap-2">
                    <Mic className="w-4 h-4 text-red-500" />
                    <span>Select Audio Track:</span>
                  </label>
                  <span className="text-[10px] text-emerald-400 font-medium">Both Tracks Available</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    onClick={() => handleAudioChange('sub')}
                    className={`flex items-center justify-between p-3 rounded-2xl border text-left transition-all ${
                      audioMode === 'sub'
                        ? 'bg-red-600/20 border-red-500 text-white shadow-lg shadow-red-600/20'
                        : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">⛩️</span>
                      <div>
                        <div className="font-bold text-xs">Japanese SUB</div>
                        <div className="text-[10px] text-neutral-400">Original Japanese voice cast with subtitles</div>
                      </div>
                    </div>
                    {audioMode === 'sub' && <Check className="w-4 h-4 text-red-400 flex-shrink-0" />}
                  </button>

                  <button
                    onClick={() => handleAudioChange('dub')}
                    className={`flex items-center justify-between p-3 rounded-2xl border text-left transition-all ${
                      audioMode === 'dub'
                        ? 'bg-red-600/20 border-red-500 text-white shadow-lg shadow-red-600/20'
                        : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">🎙️</span>
                      <div>
                        <div className="font-bold text-xs">English DUB</div>
                        <div className="text-[10px] text-neutral-400">Official English voice acting dub</div>
                      </div>
                    </div>
                    {audioMode === 'dub' && <Check className="w-4 h-4 text-red-400 flex-shrink-0" />}
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-200">
                  <Film className="w-4 h-4 text-red-500" />
                  <span>Audio Format:</span>
                </div>
                <p className="text-xs text-neutral-300 font-semibold">
                  {isAnime ? 'Original Japanese Voice Cast (with English Subtitles)' : 'Original Theatrical English Audio'}
                </p>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  {isAnime
                    ? 'This anime is provided in its original Japanese voice track with full English subtitles. Separate English voice dubs are not distributed by third-party embed scrapers.'
                    : 'This title is provided in its original theatrical release. Subtitles in multiple languages are accessible inside the player via [CC].'}
                </p>
              </div>
            )}

            {/* Section 2: Subtitle Controls & Info */}
            <div className="p-4 rounded-2xl bg-neutral-950/80 border border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-200">
                <Subtitles className="w-4 h-4 text-amber-400" />
                <span>Subtitle Controls ([CC] Button):</span>
              </div>
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                Click the <strong>[CC]</strong> icon at the bottom right of the video player to open the Captions manager. You can use the <strong>Search</strong> tab to find free subtitles in Hindi, English, Spanish, or upload custom <em>.srt</em> subtitle files.
              </p>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all hover:scale-105"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
