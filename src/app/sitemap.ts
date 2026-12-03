import { MetadataRoute } from 'next';
import { CURATED_CATALOG } from '@/lib/api';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://streamverse.app';
  const lastModified = new Date();

  // Static routes
  const routes = [
    '',
    '/movies',
    '/indian',
    '/series',
    '/kdrama',
    '/anime',
    '/cartoons',
    '/search',
    '/watchlist',
  ].map(route => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  // Dynamic movie & series routes
  const mediaRoutes = CURATED_CATALOG.slice(0, 50).map(item => ({
    url: `${baseUrl}/watch/${item.type}/${item.id}`,
    lastModified,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  return [...routes, ...mediaRoutes];
}
