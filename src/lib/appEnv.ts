'use client';

/**
 * Detects whether StreamVerse is currently running inside the installed
 * native Android APK (Capacitor WebView) or an installed standalone PWA.
 */
export function isRunningInApp(): boolean {
  if (typeof window === 'undefined') return false;

  const win = window as unknown as {
    Capacitor?: {
      isNativePlatform?: () => boolean;
    };
  };
  const nav = window.navigator as unknown as {
    standalone?: boolean;
    userAgent?: string;
  };

  const ua = nav.userAgent || '';

  // 1. Capacitor native bridge (injected by StreamVerse Android APK)
  const isCapacitorNative =
    Boolean(win.Capacitor?.isNativePlatform?.()) ||
    Boolean(win.Capacitor);

  // 2. Explicit StreamVerse app UA token or Android WebView excluding social in-app browsers
  const isSocialInAppBrowser = /(FBAN|FBAV|Instagram|WhatsApp|Line|Snapchat|Twitter|MicroMessenger)/i.test(ua);
  const isStreamVerseWebView =
    /StreamVerseApp/i.test(ua) ||
    document.referrer.includes('android-app://') ||
    (/; wv\)/i.test(ua) && !isSocialInAppBrowser);

  // 3. Installed PWA standalone / fullscreen modes
  const isStandalonePWA =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    nav.standalone === true;

  return isCapacitorNative || isStreamVerseWebView || isStandalonePWA;
}
