import React from 'react';
import { Metadata } from 'next';
import { getIndianContent } from '@/lib/api';
import IndianClient from './IndianClient';

export const metadata: Metadata = {
  title: 'Indian Blockbusters & Desi Series | StreamVerse',
  description: 'Stream top Bollywood movies, South Indian blockbusters, and trending Desi web series in HD.',
};

export const revalidate = 3600;

export default async function IndianPage() {
  const items = await getIndianContent();

  return <IndianClient initialItems={items} />;
}
