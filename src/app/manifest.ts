import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'StreamVerse - Free Movies, Series & Anime',
    short_name: 'StreamVerse',
    description: 'Stream your favorite movies, series, anime, cartoons and Bollywood hits in HD.',
    start_url: '/',
    display: 'standalone',
    background_color: '#08090d',
    theme_color: '#08090d',
    orientation: 'any',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  };
}
