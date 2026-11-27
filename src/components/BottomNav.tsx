'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Flame, Clapperboard, Crown, Tv, Bookmark } from 'lucide-react';
import { getWatchlist } from '@/lib/storage';

export default function BottomNav() {
  const pathname = usePathname();
  const [watchlistCount, setWatchlistCount] = useState(0);

  useEffect(() => {
    const updateCount = () => {
      setWatchlistCount(getWatchlist().length);
    };
    updateCount();
    window.addEventListener('watchlist_updated', updateCount);
    return () => window.removeEventListener('watchlist_updated', updateCount);
  }, []);

  const navItems = [
    { label: 'Home', href: '/', icon: Flame },
    { label: 'Movies', href: '/movies', icon: Clapperboard },
    { label: 'Indian', href: '/indian', icon: Crown },
    { label: 'Series', href: '/series', icon: Tv },
    { label: 'Watchlist', href: '/watchlist', icon: Bookmark, badge: watchlistCount },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-neutral-950/92 backdrop-blur-2xl border-t border-white/10 px-2 py-1.5 shadow-[0_-10px_30px_rgba(0,0,0,0.85)] pb-[calc(0.4rem+env(safe-area-inset-bottom,0px))]"
      aria-label="Mobile Navigation"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all relative ${
                isActive
                  ? 'text-red-500 font-bold scale-105'
                  : 'text-neutral-400 hover:text-neutral-200 font-medium'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'stroke-[2.5px] scale-110 drop-shadow-[0_0_8px_rgba(229,9,20,0.6)]' : 'stroke-[1.75px]'}`} />
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 px-1.5 py-0.2 bg-red-600 text-white text-[9px] font-black rounded-full min-w-[15px] h-[15px] flex items-center justify-center shadow-md animate-pulse">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] mt-1 tracking-tight ${isActive ? 'text-red-500 font-bold' : 'text-neutral-400'}`}>
                {item.label}
              </span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-red-500 shadow-[0_0_6px_#ef4444] mt-0.5" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
