import React from 'react';
import Link from 'next/link';
import { Play, ShieldCheck, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-neutral-950/80 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-white">
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </div>
              <span className="text-lg font-black text-white tracking-tight">
                STREAM<span className="text-red-500">VERSE</span>
              </span>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed max-w-md">
              StreamVerse does not host or store any video files on its servers. All contents are provided by non-affiliated third parties and public metadata APIs (TMDB & Jikan).
            </p>
            <div className="flex items-center gap-2 text-[11px] text-neutral-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Safe, fast, and responsive streaming interface</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Browse</h4>
            <ul className="space-y-1.5 text-xs text-neutral-400">
              <li><Link href="/movies" className="hover:text-white transition-colors">Movies</Link></li>
              <li><Link href="/indian" className="hover:text-white transition-colors">Indian &amp; Bollywood</Link></li>
              <li><Link href="/series" className="hover:text-white transition-colors">TV Series</Link></li>
              <li><Link href="/kdrama" className="hover:text-white transition-colors">K-Dramas</Link></li>
              <li><Link href="/anime" className="hover:text-white transition-colors">Anime</Link></li>
              <li><Link href="/cartoons" className="hover:text-white transition-colors">Cartoons</Link></li>
              <li><Link href="/watchlist" className="hover:text-white transition-colors">My Watchlist</Link></li>
            </ul>
          </div>

          {/* Tech & Data Credits */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Powered By</h4>
            <ul className="space-y-1.5 text-xs text-neutral-400">
              <li><span className="text-neutral-300">TMDB</span> (Movie & TV Metadata)</li>
              <li><span className="text-neutral-300">Jikan API</span> (MyAnimeList Anime Data)</li>
              <li><span className="text-neutral-300">HLS.js</span> (Adaptive Bitrate Streaming)</li>
              <li><span className="text-neutral-300">Next.js & Supabase Ready</span></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <span>&copy; {new Date().getFullYear()} StreamVerse. All rights reserved.</span>
          <div className="flex items-center gap-1">
            <span>Built with Next.js & Tailwind CSS</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

