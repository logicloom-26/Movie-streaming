'use client';

import React, { useEffect, useState } from 'react';
import { isRunningInApp } from '@/lib/appEnv';

declare global {
  interface Window {
    __deferredPWAInstallPrompt?: any;
    __triggerPWAInstall?: () => Promise<boolean>;
  }
}

export default function PWAProvider({ children }: { children: React.ReactNode }) {
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Check if running in native Android APK or standalone PWA mode
    setIsStandalone(isRunningInApp());

    // Register PWA Service Worker
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('/sw.js')
          .then((reg) => {
            console.log('✅ [StreamVerse PWA] Service Worker registered:', reg.scope);
          })
          .catch((err) => {
            console.warn('⚠️ [StreamVerse PWA] Service Worker registration failed:', err);
          });
      });
    }

    // Capture the PWA install prompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      window.__deferredPWAInstallPrompt = e;
      window.dispatchEvent(new Event('streamverse_pwa_ready'));
      console.log('📲 [StreamVerse PWA] Install prompt captured and ready');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Global helper for any component to trigger install
    window.__triggerPWAInstall = async (): Promise<boolean> => {
      const promptEvent = window.__deferredPWAInstallPrompt;
      if (!promptEvent) {
        return false;
      }
      try {
        promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice.outcome === 'accepted') {
          console.log('🎉 [StreamVerse PWA] User accepted app installation');
          window.__deferredPWAInstallPrompt = null;
          window.dispatchEvent(new Event('streamverse_pwa_installed'));
          return true;
        }
      } catch (err) {
        console.warn('PWA install error:', err);
      }
      return false;
    };

    window.addEventListener('appinstalled', () => {
      window.__deferredPWAInstallPrompt = null;
      window.dispatchEvent(new Event('streamverse_pwa_installed'));
      console.log('🎉 [StreamVerse PWA] App installed successfully');
    });

    // Clear video player iframe focus when user taps anywhere on the host page
    // (such as Adsterra banners, Social Bar notifications, or navigation links)
    const clearVideoPlayerFocus = () => {
      const active = document.activeElement as HTMLElement | null;
      if (active && active.getAttribute && active.getAttribute('data-video-player') === 'true') {
        active.blur();
      }
    };

    document.addEventListener('touchstart', clearVideoPlayerFocus, { capture: true, passive: true });
    document.addEventListener('pointerdown', clearVideoPlayerFocus, { capture: true, passive: true });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      document.removeEventListener('touchstart', clearVideoPlayerFocus, { capture: true });
      document.removeEventListener('pointerdown', clearVideoPlayerFocus, { capture: true });
    };
  }, []);

  return <>{children}</>;
}
