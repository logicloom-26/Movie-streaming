import React from 'react';
import { notFound } from 'next/navigation';
import { getMediaById, CURATED_CATALOG } from '@/lib/api';
import WatchPageClient from './WatchPageClient';

interface WatchPageProps {
  params: Promise<{
    type: string;
    id: string;
  }>;
  searchParams: Promise<{
    ep?: string;
    season?: string;
    t?: string;
  }>;
}

export default async function WatchPage({ params, searchParams }: WatchPageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const id = resolvedParams.id;
  const media = await getMediaById(id);

  if (!media) {
    notFound();
  }

  const seasonNumber = resolvedSearchParams.season ? parseInt(resolvedSearchParams.season, 10) : 1;
  const epNumber = resolvedSearchParams.ep ? parseInt(resolvedSearchParams.ep, 10) : 1;
  const resumeSeconds = resolvedSearchParams.t ? Math.max(0, parseInt(resolvedSearchParams.t, 10) || 0) : 0;
  const related = CURATED_CATALOG.filter(
    item => item.id !== media.id && (item.type === media.type || item.genres.some(g => media.genres.includes(g)))
  );

  return (
    <WatchPageClient
      media={media}
      related={related}
      initialSeasonNumber={seasonNumber}
      initialEpisodeNumber={epNumber}
      initialResumeSeconds={resumeSeconds}
    />
  );
}

