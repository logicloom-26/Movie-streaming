import React from 'react';
import Link from 'next/link';
import { Film, Home, Search, Clapperboard, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-20">
      <div className="max-w-md w-full text-center space-y-6">
        {/* Glow & Icon */}
        <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-red-600/20 blur-2xl animate-pulse" />
          <div className="relative w-20 h-20 rounded-3xl bg-neutral-900 border border-red-500/30 flex items-center justify-center text-red-500 shadow-xl shadow-red-600/20">
            <Film className="w-10 h-10" />
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase font-bold tracking-widest text-red-500 bg-red-600/10 px-3 py-1 rounded-full border border-red-500/20">
            Error 404
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Lost in the StreamVerse?
          </h1>
          <p className="text-sm text-neutral-400 max-w-sm mx-auto leading-relaxed">
            The movie, series, or page you are looking for doesn&rsquo;t exist, was removed, or has moved to another galaxy.
          </p>
        </div>

        {/* Navigation Options */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-600/30 hover:scale-105 active:scale-95 transition-all"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/search"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-neutral-200 hover:text-white transition-all"
          >
            <Search className="w-4 h-4" />
            <span>Search Catalog</span>
          </Link>
        </div>

        {/* Quick Links */}
        <div className="pt-6 border-t border-white/5 flex items-center justify-center gap-4 text-xs text-neutral-400">
          <Link href="/movies" className="hover:text-red-400 transition-colors">
            Movies
          </Link>
          <span>&bull;</span>
          <Link href="/indian" className="hover:text-red-400 transition-colors">
            Indian &amp; Bollywood
          </Link>
          <span>&bull;</span>
          <Link href="/anime" className="hover:text-red-400 transition-colors">
            Anime
          </Link>
          <span>&bull;</span>
          <Link href="/series" className="hover:text-red-400 transition-colors">
            Series
          </Link>
        </div>
      </div>
    </div>
  );
}
