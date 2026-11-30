import { NextRequest, NextResponse } from 'next/server';
import { getMediaById } from '@/lib/api';
import { fetchSeriesEpisodesFromAPI } from '@/lib/seriesEpisodes';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Missing id parameter' }, { status: 400 });
  }

  try {
    const media = await getMediaById(id);
    if (!media) {
      return NextResponse.json({ error: 'Media not found' }, { status: 404 });
    }

    const episodes = await fetchSeriesEpisodesFromAPI(media);
    return NextResponse.json({ episodes });
  } catch (err: any) {
    console.error('API /api/episodes error:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
