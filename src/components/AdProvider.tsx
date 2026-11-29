'use client';

import React from 'react';
import Script from 'next/script';
import { ADS_CONFIG } from '@/lib/ads';

export default function AdProvider({ children }: { children: React.ReactNode }) {
  const socialBarUrl = ADS_CONFIG.adsterra.socialBarScriptUrl;
  const monetagScriptUrl = ADS_CONFIG.monetag.zoneTagScriptUrl;

  return (
    <>
      {socialBarUrl && (
        <Script
          src={socialBarUrl}
          strategy="lazyOnload"
          data-cfasync="false"
        />
      )}
      {monetagScriptUrl && (
        <Script
          src={monetagScriptUrl}
          strategy="lazyOnload"
        />
      )}
      {children}
    </>
  );
}
