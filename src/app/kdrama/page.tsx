import React from 'react';
import { getKDramas } from '@/lib/api';
import KDramaClient from './KDramaClient';

export const revalidate = 3600;

export default async function KDramaPage() {
  const kdramas = await getKDramas();

  return <KDramaClient initialItems={kdramas} />;
}
