'use client';

import React, { useState, useEffect } from 'react';
import { Download, Smartphone, X, CheckCircle, Share2, PlusSquare, Sparkles } from 'lucide-react';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function InstallAppModal({ isOpen, onClose }: InstallAppModalProps) {
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [installSupported, setInstallSupported] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ua = window.navigator.userAgent.toLowerCase();
    const iosCheck = /iphone|ipad|ipod/.test(ua);
    setIsIOS(iosCheck);

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(Boolean(standalone));

    const checkInstall = () => {
      setInstallSupported(Boolean(window.__deferredPWAInstallPrompt) || iosCheck);
    };

    checkInstall();
    window.addEventListener('streamverse_pwa_ready', checkInstall);
    window.addEventListener('streamverse_pwa_installed', () => {
      setIsStandalone(true);
      onClose();
    });

    return () => {
      window.removeEventListener('streamverse_pwa_ready', checkInstall);
    };
  }, [onClose]);

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    if (window.__triggerPWAInstall) {
      const success = await window.__triggerPWAInstall();
      if (success) {
        onClose();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-md rounded-3xl bg-neutral-900 border border-white/10 p-6 shadow-2xl text-white space-y-5"
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
          title="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Icon */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-400 flex items-center justify-center shadow-lg shadow-red-600/30">
            <Smartphone className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>Download StreamVerse</span>
              <span className="px-2 py-0.5 rounded-full bg-red-600/20 text-red-400 text-[10px] font-extrabold uppercase">
                App
              </span>
            </h3>
            <p className="text-xs text-neutral-400">Install to your device for the best streaming experience</p>
          </div>
        </div>

        {/* Benefits list */}
        <div className="space-y-2.5 bg-black/40 rounded-2xl p-4 border border-white/5 text-xs">
          <div className="flex items-center gap-2.5 text-neutral-200">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span><strong>Anti-Popup Protection:</strong> Blocks rogue ad tabs & redirects</span>
          </div>
          <div className="flex items-center gap-2.5 text-neutral-200">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span><strong>Full-Screen Cinema Mode:</strong> No browser search bars or URL tabs</span>
          </div>
          <div className="flex items-center gap-2.5 text-neutral-200">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span><strong>1-Tap Home Screen Access:</strong> Instant launch like Netflix or Disney+</span>
          </div>
          <div className="flex items-center gap-2.5 text-neutral-200">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span><strong>Synced Watch Progress:</strong> Resume your movies and series seamlessly</span>
          </div>
        </div>

        {/* Platform specific instructions */}
        {isIOS ? (
          <div className="p-3.5 rounded-2xl bg-red-950/30 border border-red-500/20 space-y-2 text-xs">
            <div className="font-bold text-red-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>How to install on iPhone & iPad:</span>
            </div>
            <ol className="space-y-1.5 text-neutral-300 list-decimal list-inside pl-1 text-[11px]">
              <li>
                Tap the <strong>Share</strong> button <Share2 className="w-3.5 h-3.5 inline mx-1 text-blue-400" /> at the bottom of Safari
              </li>
              <li>
                Scroll down and select <strong>Add to Home Screen</strong> <PlusSquare className="w-3.5 h-3.5 inline mx-1 text-neutral-200" />
              </li>
              <li>
                Tap <strong>Add</strong> in the top-right corner to finish!
              </li>
            </ol>
          </div>
        ) : (
          <div className="space-y-2.5">
            {/* Native Android APK Direct Download - 100% Anti-Popup Shield */}
            <a
              href="/StreamVerse.apk"
              download="StreamVerse.apk"
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-red-600 via-red-500 to-rose-500 hover:from-red-500 hover:to-rose-400 text-white font-bold text-sm shadow-xl shadow-red-600/30 flex items-center justify-center gap-2 transition-all transform active:scale-[0.98] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Android APK</span>
              <span className="ml-1 px-1.5 py-0.5 rounded-md bg-black/30 text-[10px] font-extrabold text-emerald-300">
                0 ADS SHIELD
              </span>
            </a>

            {/* Browser PWA / Web App Install */}
            <button
              onClick={handleInstallClick}
              className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-neutral-200 font-semibold text-xs border border-white/10 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Install Web App (PWA)</span>
            </button>

            <p className="text-[10px] text-center text-neutral-400 pt-1">
              Android APK contains our built-in native shield to silently drop iframe popups.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
