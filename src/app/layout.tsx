import type { Metadata, Viewport } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import BottomNav from '@/components/BottomNav';
import Footer from '@/components/Footer';
import AdProvider from '@/components/AdProvider';
import PWAProvider from '@/components/PWAProvider';
import InstallAppBanner from '@/components/InstallAppBanner';
import GoogleAnalytics from '@/components/GoogleAnalytics';

export const viewport: Viewport = {
  themeColor: '#08090d',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://streamverse.app'),
  title: {
    default: 'StreamVerse - Free Movies, Series, Anime & Bollywood',
    template: '%s | StreamVerse',
  },
  description: 'Stream your favorite movies, TV series, anime, cartoons, and Bollywood hits in HD with zero interruptions.',
  keywords: [
    'movies',
    'free streaming',
    'watch series online',
    'anime sub and dub',
    'bollywood movies',
    'desi series',
    'cartoons',
    'streamverse',
  ],
  authors: [{ name: 'StreamVerse' }],
  creator: 'StreamVerse',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'StreamVerse',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'StreamVerse',
    title: 'StreamVerse - Free Movies, Series, Anime & Bollywood',
    description: 'Stream your favorite movies, TV series, anime, cartoons, and Bollywood hits in HD with zero interruptions.',
    images: [
      {
        url: '/posters/3-idiots-backdrop.jpg',
        width: 1200,
        height: 630,
        alt: 'StreamVerse Free Streaming',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'StreamVerse - Free Movies, Series, Anime & Bollywood',
    description: 'Stream your favorite movies, TV series, anime, cartoons, and Bollywood hits in HD.',
    images: ['/posters/3-idiots-backdrop.jpg'],
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://vidlink.pro" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://vidlink.pro" />
        <link rel="preconnect" href="https://player.autoembed.me" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://player.autoembed.me" />
        <link rel="preconnect" href="https://vidfast.pro" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://vidfast.pro" />
        <link rel="preconnect" href="https://vidsrc.sh" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://vidsrc.sh" />
      </head>
      <body className="min-h-screen bg-[#08090d] text-neutral-100 flex flex-col selection:bg-red-600 selection:text-white overflow-x-hidden">
        <GoogleAnalytics />
        <PWAProvider>
          <AdProvider>
            <Navbar />
            <main className="flex-1 pb-16 md:pb-0">
              {children}
            </main>
            <BottomNav />
            <Footer />
            <InstallAppBanner />
          </AdProvider>
        </PWAProvider>
      </body>
    </html>
  );
}
