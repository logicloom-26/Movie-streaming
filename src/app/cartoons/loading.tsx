import React from 'react';

export default function CartoonsLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-6 animate-pulse">
      <div className="flex items-center gap-3 pb-4 border-b border-white/10">
        <div className="w-11 h-11 rounded-xl bg-white/10" />
        <div className="space-y-2">
          <div className="w-48 h-7 bg-white/10 rounded-md" />
          <div className="w-64 h-3.5 bg-white/5 rounded-md" />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 justify-items-center">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="flex flex-col w-44 sm:w-52 space-y-3">
            <div className="w-full aspect-[2/3] rounded-2xl bg-white/5 border border-white/10" />
            <div className="w-3/4 h-4 bg-white/10 rounded" />
            <div className="flex justify-between">
              <div className="w-1/3 h-3 bg-white/5 rounded" />
              <div className="w-1/4 h-3 bg-white/5 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

