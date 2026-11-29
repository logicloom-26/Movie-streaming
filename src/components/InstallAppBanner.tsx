'use client';

import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Sparkles } from 'lucide-react';
import InstallAppModal from './InstallAppModal';

export default function InstallAppBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Check if in standalone mode
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
      document.referrer.includes('android-app://');

    if (standalone) return;

    // Check if dismissed in last 48 hours
    const dismissedAt = localStorage.getItem('streamverse_install_dismissed');
    if (dismissedAt) {
      const elapsed = Date.now() - parseInt(dismissedAt, 10);
      if (elapsed < 48 * 60 * 60 * 1000) return;
    }

    // Show after 3 seconds of browsing
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 3000);

    const handleInstalled = () => {
      setIsVisible(false);
    };
    window.addEventListener('streamverse_pwa_installed', handleInstalled);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('streamverse_pwa_installed', handleInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    try {
      localStorage.setItem('streamverse_install_dismissed', Date.now().toString());
    } catch {}
  };

  const handleOpenInstall = () => {
    setModalOpen(true);
  };

  if (!isVisible) {
    return <InstallAppModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />;
  }

  return (
    <>
      <div className="fixed bottom-16 md:bottom-6 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-sm z-40 animate-in slide-in-from-bottom-5 duration-300">
        <div className="p-3.5 rounded-2xl bg-neutral-900/95 backdrop-blur-xl border border-red-500/30 shadow-2xl text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0" onClick={handleOpenInstall}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-rose-500 flex items-center justify-center shrink-0 shadow-md shadow-red-600/30">
              <Smartphone className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-white truncate">Install StreamVerse</span>
                <span className="px-1.5 py-0.2 rounded bg-red-600/20 text-red-400 text-[9px] font-extrabold uppercase">
                  App
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 truncate">
                Popup-free, full screen &amp; faster
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleOpenInstall}
              className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md shadow-red-600/30 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Get</span>
            </button>
            <button
              onClick={handleDismiss}
              className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
              title="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <InstallAppModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
