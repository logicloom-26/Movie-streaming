import React from 'react';
import { getMarvelContent } from '@/lib/api';
import MarvelClient from './MarvelClient';

export const revalidate = 3600;

export default async function MarvelPage() {
  const marvelItems = await getMarvelContent();

  return <MarvelClient initialItems={marvelItems} />;
}
