'use client';

import React, { useEffect, useState } from 'react';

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

    // Check if running in standalone PWA mode
    const standaloneCheck =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
      document.referrer.includes('android-app://');
    setIsStandalone(Boolean(standaloneCheck));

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

    // Global Anti-Popup Shield: Prevent any rogue external scripts from opening new tabs
    const originalOpen = window.open;
    window.open = function (url?: string | URL, target?: string, features?: string): Window | null {
      if (url) {
        const urlStr = String(url).toLowerCase();
        const isInternal =
          urlStr.startsWith('/') ||
          urlStr.includes(window.location.host) ||
          urlStr.startsWith('mailto:') ||
          urlStr.startsWith('tel:');

        if (!isInternal) {
          console.warn('🛡️ [Global AdShield] Blocked rogue external popup tab attempt:', url);
          return null;
        }
      }
      return originalOpen.call(window, url, target, features);
    };

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.open = originalOpen;
    };
  }, []);

  return <>{children}</>;
}
