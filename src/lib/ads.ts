/**
 * Centralized Ad & Monetization Configuration
 *
 * StreamVerse supports top high-CPM ad networks for streaming websites:
 * - Adsterra (Banners, Social Bar, Direct Smartlink)
 * - Monetag (Popunder, Push, Direct Smartlink)
 * - Custom Direct Links / CPA Smartlinks
 */

export interface AdConfig {
  // Direct Link / Popunder URL (triggers on Pre-Roll / Mid-Roll ad gate or click)
  directSmartLink: string;

  // Adsterra Banners (728x90 Leaderboard & 300x250 Rectangle)
  adsterra: {
    banner728x90Key: string;
    banner728x90Src: string;
    banner300x250Key: string;
    banner300x250Src: string;
    socialBarScriptUrl: string;
  };

  // Monetag configuration
  monetag: {
    zoneTagScriptUrl: string;
  };

  // Ad frequency controls
  settings: {
    prerollDurationSeconds: number;
    prerollSkippableAfter: number;
    midrollIntervalMinutes: number;
  };
}

export const ADS_CONFIG: AdConfig = {
  directSmartLink: process.env.NEXT_PUBLIC_POPUNDER_URL || '',
  adsterra: {
    banner728x90Key: process.env.NEXT_PUBLIC_ADSTERRA_728x90_KEY || '2262ae105b4d2583edd8cdc8ad4d6e0a',
    banner728x90Src: process.env.NEXT_PUBLIC_ADSTERRA_728x90_SRC || 'https://bancadeltempoidea.org/22/2262ae105b4d2583edd8cdc8ad4d6e0a',
    banner300x250Key: process.env.NEXT_PUBLIC_ADSTERRA_300x250_KEY || '5787fe30bf0686971896d9674e40e86f',
    banner300x250Src: process.env.NEXT_PUBLIC_ADSTERRA_300x250_SRC || 'https://bancadeltempoidea.org/22/5787fe30bf0686971896d9674e40e86f',
    socialBarScriptUrl: process.env.NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR || 'https://bancadeltempoidea.org/14/093e78f5b8bbbc1681f2da55769796da',
  },
  monetag: {
    zoneTagScriptUrl: process.env.NEXT_PUBLIC_MONETAG_SCRIPT || '',
  },
  settings: {
    prerollDurationSeconds: 15, // High CTR without frustrating users
    prerollSkippableAfter: 5,
    midrollIntervalMinutes: 15,
  },
};
