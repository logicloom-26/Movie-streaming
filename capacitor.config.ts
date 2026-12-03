import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.streamverse.movie',
  appName: 'StreamVerse',
  webDir: 'public',
  server: {
    url: 'https://movie-streaming-pearl.vercel.app',
    cleartext: true,
    androidScheme: 'https',
    allowNavigation: [
      'movie-streaming-pearl.vercel.app',
      '*.vercel.app',
      '*.vidlink.pro',
      '*.vidfast.pro',
      '*.vidfast.vc',
      '*.autoembed.me',
      '*.vidsrc.sh',
      '*.vidsrc.su',
      '*.2embed.cc',
      '*.youtube.com',
      '*.googleapis.com',
      '*.google.com',
      '*.gstatic.com',
      '*.tmdb.org',
      '*.myanimelist.net',
      '*.tvmaze.com',
    ],
  },
  android: {
    appendUserAgent: 'StreamVerseApp/1.0',
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: true,
  },
};

export default config;
