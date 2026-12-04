'use client';

import React, { useState, useEffect } from 'react';
import { Timer, ExternalLink, ShieldCheck, SkipForward, Sparkles } from 'lucide-react';
import { ADS_CONFIG } from '@/lib/ads';

interface AdGateProps {
  type: 'preroll' | 'midroll';
  durationSeconds?: number;     // e.g. 60 seconds
  skippableAfter?: number;      // e.g. 10 seconds
  onComplete: () => void;
  adUrl?: string;
  title?: string;
}

export default function AdGate({
  type,
  durationSeconds = 60,
  skippableAfter = 10,
  onComplete,
  adUrl = '',
  title = 'Sponsored Presentation',
}: AdGateProps) {
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  const [canSkip, setCanSkip] = useState(skippableAfter <= 0);

  // Active Monetag / Adsterra SmartLink URL
  const targetUrl = adUrl || ADS_CONFIG.directSmartLink || process.env.NEXT_PUBLIC_POPUNDER_URL || '';

  // Adsterra Banner Setup for in-player display
  const bannerKey = ADS_CONFIG.adsterra.banner300x250Key || ADS_CONFIG.adsterra.banner728x90Key;
  const isSquare = Boolean(ADS_CONFIG.adsterra.banner300x250Key);
  const bannerWidth = isSquare ? 300 : 728;
  const bannerHeight = isSquare ? 250 : 90;
  const bannerSrc = isSquare
    ? ADS_CONFIG.adsterra.banner300x250Src || `//www.highperformanceformat.com/${bannerKey}/invoke.js`
    : ADS_CONFIG.adsterra.banner728x90Src || `//www.highperformanceformat.com/${bannerKey}/invoke.js`;

  const iframeHtml = bannerKey
    ? `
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
              'key' : '${bannerKey}',
              'format' : 'iframe',
              'height' : ${bannerHeight},
              'width' : ${bannerWidth},
              'params' : {}
            };
          </script>
          <script type="text/javascript" src="${bannerSrc}"></script>
        </body>
      </html>
    `
    : '';

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) {
      onComplete();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        const next = Math.max(0, prev - 1);
        const elapsed = durationSeconds - next;
        if (skippableAfter > 0 && elapsed >= skippableAfter) {
          setCanSkip(true);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, durationSeconds, skippableAfter, onComplete]);

  const handleSkipClick = () => {
    onComplete();
  };

  const progressPercent = ((durationSeconds - timeLeft) / durationSeconds) * 100;
  const skipCountdown = Math.max(0, skippableAfter - (durationSeconds - timeLeft));

  return (
    <div className="absolute inset-0 z-40 bg-neutral-950/95 backdrop-blur-xl flex flex-col justify-between p-2.5 sm:p-6 animate-in fade-in duration-300 select-none overflow-hidden">
      {/* ALWAYS-VISIBLE FLOATING TOP-RIGHT SKIP / COUNTDOWN BUTTON (GUARANTEED FOR MOBILE) */}
      <div className="absolute top-2 right-2 sm:top-3 sm:right-3 z-50 pointer-events-auto">
        {canSkip ? (
          <button
            onClick={handleSkipClick}
            className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-xs sm:text-sm shadow-2xl shadow-red-600/50 transition-all hover:scale-105 active:scale-95 cursor-pointer ring-2 ring-white/30 animate-pulse"
          >
            <span>Skip Ad</span>
            <SkipForward className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
          </button>
        ) : (
          <div className="flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-black/80 border border-white/20 text-neutral-300 font-mono text-[11px] sm:text-xs backdrop-blur-md shadow-lg">
            <Timer className="w-3.5 h-3.5 text-amber-400" />
            <span>Skip in <strong className="text-white">{skipCountdown}s</strong></span>
          </div>
        )}
      </div>

      {/* Top Status Bar */}
      <div className="flex items-center justify-between gap-2 pr-28 sm:pr-0">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-white/10 text-neutral-300 border border-white/10 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider">
            Sponsored
          </span>
          <span className="hidden sm:inline text-xs text-neutral-400 truncate max-w-xs">{title}</span>
        </div>

        {/* Desktop Countdown Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-white/10 text-white font-mono text-xs shadow-lg">
          <Timer className="w-3.5 h-3.5 text-red-500" />
          <span>Starts in <strong>{timeLeft}s</strong></span>
        </div>
      </div>

      {/* Center Showcase Area */}
      <div className="flex flex-col items-center justify-center text-center max-w-4xl mx-auto space-y-2 sm:space-y-3.5 my-auto w-full px-1">
        {/* Live Ad Unit */}
        {bannerKey ? (
          <div
            className="relative group p-1 sm:p-2 rounded-2xl bg-neutral-900/90 border border-white/10 shadow-2xl overflow-hidden max-w-full transition-all flex items-center justify-center"
            title="Sponsor presentation"
          >
            <div
              className={
                isSquare
                  ? 'w-[138px] h-[115px] min-[400px]:w-[150px] min-[400px]:h-[125px] sm:w-[240px] sm:h-[200px] md:w-[300px] md:h-[250px] flex items-center justify-center overflow-hidden'
                  : 'flex items-center justify-center max-w-full overflow-hidden'
              }
            >
              <div
                className={
                  isSquare
                    ? 'flex items-center justify-center shrink-0 origin-center scale-[0.46] min-[400px]:scale-50 sm:scale-[0.8] md:scale-100'
                    : 'flex items-center justify-center shrink-0 origin-center scale-[0.42] min-[400px]:scale-[0.52] sm:scale-[0.8] md:scale-100 -my-6 min-[400px]:-my-5 sm:-my-2 md:my-0'
                }
              >
                <iframe
                  title="adsterra-preroll-ad"
                  srcDoc={iframeHtml}
                  width={bannerWidth}
                  height={bannerHeight}
                  scrolling="no"
                  frameBorder="0"
                  className="rounded-xl"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="p-3 sm:p-6 rounded-2xl bg-neutral-900/80 border border-white/10 max-w-md w-full">
            <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-red-500 mx-auto mb-1.5" />
            <h3 className="text-sm sm:text-base font-bold text-white">Connecting to Stream...</h3>
            <p className="text-[11px] sm:text-xs text-neutral-400 mt-0.5">High definition server initialization</p>
          </div>
        )}

        {/* Sponsor Action Button (Explicit user tap opens Direct Smartlink cleanly) */}
        {targetUrl && (
          <div className="flex flex-col items-center gap-1">
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-1.5 sm:px-6 sm:py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[11px] sm:text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-xl shadow-red-600/30 cursor-pointer"
            >
              <span>Visit Sponsor</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span className="hidden sm:inline text-[11px] text-neutral-400">
              Supports free streaming on StreamVerse
            </span>
          </div>
        )}
      </div>

      {/* Bottom Progress Bar & Desktop Skip Controls */}
      <div className="space-y-2 pt-2 sm:pt-3 border-t border-white/10">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-neutral-400 text-[10px] sm:text-[11px]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ad 1 of 1</span>
          </div>

          {/* Bottom Skip Button (Desktop / larger screens) */}
          {skippableAfter > 0 && (
            <div className="hidden sm:block">
              {canSkip ? (
                <button
                  onClick={handleSkipClick}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <span>Skip Ad</span>
                  <SkipForward className="w-3.5 h-3.5 fill-current" />
                </button>
              ) : (
                <div className="px-3 py-1 rounded-xl bg-neutral-900 border border-white/10 text-neutral-400 text-xs font-medium">
                  Skip in {skipCountdown}s
                </div>
              )}
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1 sm:h-1.5 bg-neutral-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-red-600 to-amber-500 transition-all duration-1000 ease-linear rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
