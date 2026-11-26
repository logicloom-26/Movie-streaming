import React, { Suspense } from 'react';
import SearchClient from './SearchClient';

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 text-center text-neutral-400">Loading search...</div>}>
      <SearchClient />
    </Suspense>
  );
}

