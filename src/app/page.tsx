import React from 'react';
import HeroBanner from '@/components/HeroBanner';
import MediaRow from '@/components/MediaRow';
import ContinueWatchingRow from '@/components/ContinueWatchingRow';
import AdBanner from '@/components/AdBanner';
import {
  getFeaturedMedia,
  getTrendingMovies,
  getTrendingSeries,
  getKDramas,
  getTopCartoons,
  getLiveAnime,
  getIndianContent,
  getMarvelContent,
} from '@/lib/api';
import { testMongoConnection } from '@/lib/mongodb';

export const revalidate = 3600; // Cache for 1 hour

export default async function HomePage() {
  if (process.env.NODE_ENV === 'development') {
    testMongoConnection().catch(() => {});
  }

  const [featured, movies, series, kdramas, cartoons, anime, indian, marvel] = await Promise.all([
    getFeaturedMedia(),
    getTrendingMovies(),
    getTrendingSeries(),
    getKDramas(),
    getTopCartoons(),
    getLiveAnime(15),
    getIndianContent(),
    getMarvelContent(),
  ]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Showcase Banner */}
      <HeroBanner media={featured} />

      {/* Continue Watching (Client Local Storage) */}
      <ContinueWatchingRow />

      {/* Main Content Rows */}
      <div className="space-y-4 -mt-6 sm:-mt-10 relative z-20">
        <MediaRow
          title="Trending Movies"
          items={movies}
          iconType="movie"
          viewAllHref="/movies"
        />

        <MediaRow
          title="Indian Blockbusters & Desi Series"
          items={indian}
          iconType="movie"
          viewAllHref="/indian"
        />

        <MediaRow
          title="Marvel Cinematic Universe"
          items={marvel}
          iconType="movie"
          viewAllHref="/movies?filter=marvel"
        />

        <MediaRow
          title="Top Anime (Sub & Dub)"
          items={anime}
          iconType="anime"
          viewAllHref="/anime"
        />

        {/* High-visibility monetization banner */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          <AdBanner format="auto" />
        </div>

        <MediaRow
          title="Popular TV Series"
          items={series}
          iconType="series"
          viewAllHref="/series"
        />

        <MediaRow
          title="Popular Complete K-Dramas"
          items={kdramas}
          iconType="kdrama"
          viewAllHref="/kdrama"
        />

        <MediaRow
          title="Top Animated Cartoons"
          items={cartoons}
          iconType="cartoon"
          viewAllHref="/cartoons"
        />
      </div>
    </div>
  );
}
