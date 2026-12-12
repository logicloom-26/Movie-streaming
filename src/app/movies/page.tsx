import React, { Suspense } from 'react';
import { getTrendingMovies } from '@/lib/api';
import MoviesClient from './MoviesClient';

export default async function MoviesPage() {
  const movies = await getTrendingMovies();

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#08090d]" />}>
      <MoviesClient initialMovies={movies} />
    </Suspense>
  );
}
