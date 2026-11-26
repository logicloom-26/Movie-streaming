import React from 'react';
import { getTrendingMovies } from '@/lib/api';
import MediaCard from '@/components/MediaCard';
import { Clapperboard } from 'lucide-react';

export default async function MoviesPage() {
  const movies = await getTrendingMovies();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-white/10">
        <div className="p-2.5 rounded-xl bg-red-600/10 border border-red-500/20 text-red-500">
          <Clapperboard className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Free Movies</h1>
          <p className="text-xs text-neutral-400">Stream top Hollywood and international blockbusters in HD</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 justify-items-center">
        {movies.map(movie => (
          <MediaCard key={movie.id} media={movie} />
        ))}
      </div>
    </div>
  );
}

