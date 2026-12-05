import type { Metadata } from 'next';
import { Cinzel, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import React from 'react';
import { SITE } from '../config/site.js';
import { AppProvider } from '../context/AppContext.js';
import { Nav } from '../components/Nav.js';
import { Footer } from '../components/Footer.js';
import { AnnouncementBar } from '../components/AnnouncementBar.js';
import { CartDrawerMount } from '../components/CartDrawerMount.js';
import { SearchModalMount } from '../components/SearchModalMount.js';
import { WhatsAppLiveChat } from '../components/WhatsAppLiveChat.js';
import { ReviewPopup } from '../components/ReviewPopup.js';
import { HideOnPrivatePages } from '../components/HideOnPrivatePages.js';
import dynamic from 'next/dynamic';
import './globals.css';

// Keyword-mapping overlay: on for local dev and Vercel preview builds, never on production.
// Loaded as a separate chunk so the internal keyword data is never in the production page bundles.
const KeywordMapPanel = dynamic(() => import('../components/KeywordMapPanel.js').then((m) => m.KeywordMapPanel));
const SHOW_KEYWORD_MAP = process.env.VERCEL_ENV !== 'production' && process.env.SHOW_KEYWORD_MAP !== '0';

const siteUrl = `https://${SITE.domain}`;

// Default share image for every page that does not set its own.
const OG_IMAGE = {
  url: '/images/hero/hero-1.jpg',
  width: 2048,
  height: 1365,
  alt: 'PROPPS PTY LTD - Australian cinema prop money',
};

// Self-hosted via next/font/google: downloaded and served from our own
// domain at build time (no render-blocking third-party stylesheet request,
// no separate DNS/connection cost). Replaces the earlier Google Fonts
// <link> tag flagged in the Lighthouse performance audit.
const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800', '900'],
  variable: '--font-cinzel',
  display: 'swap',
});
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE.name} | Australian Prop Money & Cinema Reproduction Currency`,
    template: `%s | ${SITE.name}`,
  },
  description:
    'Premium Australian prop money and cinema-grade reproduction currency for film, television, theatre, advertising, and training productions in Australia.',
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'PROPPS',
    locale: 'en_AU',
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    images: [OG_IMAGE.url],
  },
  alternates: {
    canonical: siteUrl,
  },
  verification: {
    google: SITE.gscVerification,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon-96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" className={`${cinzel.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}>
      <head>
        <link rel="api-catalog" href="/.well-known/api-catalog" />
        <link rel="describedby" href="/llms.txt" />
        <link rel="service-desc" href="/.well-known/mcp/server-card.json" />
        <link rel="auth" href="/auth.md" />

        <script src="/js/webmcp.js" defer />
      </head>
      <body className="min-h-screen flex flex-col bg-white text-[#1A1414] antialiased selection:bg-[#D4AF37] selection:text-white">
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <AppProvider>
          <AnnouncementBar />
          <Nav />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          <CartDrawerMount />
          <SearchModalMount />
          <WhatsAppLiveChat />
          <HideOnPrivatePages>
            <ReviewPopup />
          </HideOnPrivatePages>
          {SHOW_KEYWORD_MAP && <KeywordMapPanel />}
        </AppProvider>
      </body>
    </html>
  );
}
