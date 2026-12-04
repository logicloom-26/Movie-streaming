'use client';

import React, { useEffect, useRef, useState } from 'react';
import { DollarSign, ExternalLink, ShieldCheck } from 'lucide-react';
import { ADS_CONFIG } from '@/lib/ads';

interface AdBannerProps {
  format?: 'auto' | 'leaderboard' | 'rectangle';
  className?: string;
  adKey?: string; // Optional manual override for Adsterra key
}

export default function AdBanner({
  format = 'auto',
  className = '',
  adKey,
}: AdBannerProps) {
  const [mounted, setMounted] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    const updateViewport = () => {
      const nextIsMobile = window.innerWidth < 768;
      setIsMobileViewport(prev => (prev === nextIsMobile ? prev : nextIsMobile));
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  const isLeaderboard =
    format === 'leaderboard' || (format === 'auto' && !isMobileViewport);
  const width = isLeaderboard ? 728 : 300;
  const height = isLeaderboard ? 90 : 250;

  // Key from props or central config
  const activeKey =
    adKey ||
    (isLeaderboard
      ? ADS_CONFIG.adsterra.banner728x90Key
      : ADS_CONFIG.adsterra.banner300x250Key);

  const activeSrc = isLeaderboard
    ? ADS_CONFIG.adsterra.banner728x90Src || `//www.highperformanceformat.com/${activeKey}/invoke.js`
    : ADS_CONFIG.adsterra.banner300x250Src || `//www.highperformanceformat.com/${activeKey}/invoke.js`;

  if (!mounted) {
    return (
      <div
        className={`w-full flex items-center justify-center rounded-xl bg-neutral-900/40 border border-white/5 ${
          format === 'rectangle'
            ? 'min-h-[250px]'
            : format === 'leaderboard'
              ? 'min-h-[90px]'
              : 'min-h-[250px] md:min-h-[90px]'
        } ${className}`}
      />
    );
  }

  // If a verified Adsterra key exists, embed it cleanly in an isolated iframe
  if (activeKey) {
    const iframeHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; background: transparent; overflow: hidden; }
          </style>
        </head>
        <body>
          <script type="text/javascript">
            atOptions = {
              'key' : '${activeKey}',
              'format' : 'iframe',
              'height' : ${height},
              'width' : ${width},
              'params' : {}
            };
          </script>
          <script type="text/javascript" src="${activeSrc}"></script>
        </body>
      </html>
    `;

    return (
      <div className={`w-full flex justify-center items-center my-3 sm:my-4 overflow-hidden ${className}`}>
        <div className="max-w-full overflow-hidden flex justify-center items-center">
          <div className={isLeaderboard ? "flex justify-center origin-center scale-[0.45] min-[400px]:scale-[0.52] sm:scale-[0.75] md:scale-100 -my-6 sm:-my-2 md:my-0" : "flex justify-center"}>
            <iframe
              key={`${activeKey}-${width}x${height}`}
              title={`ad-banner-${isLeaderboard ? 'leaderboard' : 'rectangle'}`}
              srcDoc={iframeHtml}
              width={width}
              height={height}
              scrolling="no"
              frameBorder="0"
              className="rounded-lg shadow-lg border border-white/5"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
            />
          </div>
        </div>
      </div>
    );
  }

  // Fallback: If no key is set yet, display clean monetizable sponsor block
  const directLink = ADS_CONFIG.directSmartLink;

  return (
    <div
      ref={containerRef}
      className={`relative w-full rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-r from-neutral-900/80 via-neutral-950 to-neutral-900/80 flex flex-col items-center justify-center p-4 text-center my-4 shadow-xl ${
        isLeaderboard ? 'min-h-[100px] max-w-4xl mx-auto' : 'min-h-[250px] max-w-sm mx-auto'
      } ${className}`}
    >
      <div className="flex items-center gap-2 text-xs font-semibold text-neutral-300">
        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] uppercase font-bold tracking-wider">
          Sponsored
        </span>
        <span className="text-neutral-400">
          Ad Slot ({isLeaderboard ? '728x90 Leaderboard' : '300x250 Banner'})
        </span>
      </div>

      <p className="text-xs text-neutral-400 mt-2 max-w-md">
        Stream movies & anime in ultra HD with high-speed bufferless playback.
      </p>

      {directLink && directLink !== 'https://www.google.com' ? (
        <a
          href={directLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-transform hover:scale-105 shadow-md shadow-red-600/30"
        >
          <span>Explore Sponsor Offer</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      ) : null}
    </div>
  );
}
