import './globals.css';
import { LanguageProvider } from '@/lib/useTranslation';
import Script from 'next/script';
import DeferredChrome from '@/components/DeferredChrome';
// Fonts are self-hosted from @fontsource (npm) instead of next/font/google so
// the build never needs to reach fonts.googleapis.com (blocked in cloud builds).
import localFont from 'next/font/local';

const bebas = localFont({
  src: '../node_modules/@fontsource/bebas-neue/files/bebas-neue-latin-400-normal.woff2',
  weight: '400',
  display: 'swap',
  variable: '--font-bebas',
});
const barlow = localFont({
  src: [
    { path: '../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-300-normal.woff2', weight: '300', style: 'normal' },
    { path: '../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2', weight: '500', style: 'normal' },
    { path: '../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-barlow',
});

const inter = localFont({
  src: [
    { path: '../node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-inter',
});

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const metadata = {
  title: 'TRANCE NEXUS — Trance Music Portal, Artists, Charts & Festivals',
  // EN-only meta description. The previous mixed EN+JA suffix was a quality
  // signal issue for Google's title/description scoring — same-URL bilingual
  // sites should pick one canonical language for the static head and let
  // hreflang annotate the alternate. JA visitors still see JA chrome on the
  // page itself via useTranslation; what changes here is what crawlers see
  // before any client-side language switch runs.
  description: 'The comprehensive trance music portal — artists, record labels, monthly charts, radio shows, festivals, and 70+ in-depth articles covering 30 years of trance.',
  metadataBase: new URL('https://trance-nexus.com'),
  manifest: `${BASE_PATH}/manifest.webmanifest`,
  applicationName: 'TRANCE NEXUS',
  appleWebApp: {
    capable: true,
    title: 'TRANCE NEXUS',
    statusBarStyle: 'black-translucent',
  },
  icons: {
    icon: [
      { url: `${BASE_PATH}/favicon.ico`, sizes: 'any' },
      { url: `${BASE_PATH}/favicon-32x32.png`, sizes: '32x32', type: 'image/png' },
      { url: `${BASE_PATH}/favicon-16x16.png`, sizes: '16x16', type: 'image/png' },
      { url: `${BASE_PATH}/icon-192.png`, sizes: '192x192', type: 'image/png' },
      { url: `${BASE_PATH}/icon-512.png`, sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: `${BASE_PATH}/apple-touch-icon.png`, sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    type: 'website',
    siteName: 'TRANCE NEXUS',
    locale: 'en_US',
    alternateLocale: ['ja_JP'],
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'TRANCE NEXUS — Trance Music Portal' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@trance_nexus',
    images: ['/og-image.png'],
  },
  alternates: {
    // Single-URL bilingual: same URL serves both languages, with the
    // active language switched client-side via useTranslation +
    // localStorage. Per Google's hreflang guidance for same-URL bilingual
    // sites, all three (en, ja, x-default) point to the same canonical
    // URL — the alternates exist so search engines know the URL exists
    // in both languages, not so they can route to a different URL.
    // x-default explicitly maps to the same canonical and is treated as
    // the EN-default fallback for unmatched locales.
    canonical: '/',
    languages: {
      'en':       '/',
      'ja':       '/',
      'x-default': '/',
    },
    types: {
      'application/rss+xml': [
        { url: '/rss.xml', title: 'TRANCE NEXUS — Blog' },
        { url: '/rss.en.xml', title: 'TRANCE NEXUS — Blog (English)' },
        { url: '/rss.ja.xml', title: 'TRANCE NEXUS — Blog (日本語)' },
      ],
      'application/atom+xml': [
        { url: '/atom.xml', title: 'TRANCE NEXUS — Blog (Atom)' },
      ],
    },
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: dark)',  color: '#245A88' },
    { media: '(prefers-color-scheme: light)', color: '#245A88' },
  ],
};

export default function RootLayout({ children }) {
  const fontVars = `${bebas.variable} ${barlow.variable} ${inter.variable}`;
  // Initial render uses lang="en" to match LanguageProvider's initial state.
  // Once the client hydrates and reads the saved preference from
  // localStorage, useTranslation flips document.documentElement.lang. The
  // suppressHydrationWarning silences the false-positive React would log
  // if the user previously chose Japanese (the post-hydration update is
  // intentional — we serve the same static HTML to every visitor).
  return (
    <html lang="en" className={fontVars} suppressHydrationWarning>
      <head>
        {/* Logo is the brand mark in the fixed header on every page — it
            is part of the LCP candidate set on most routes, so we preload
            it from the document head. fetchpriority=high beats the default
            "low" assigned to lazy-painted images. */}
        <link
          rel="preload"
          as="image"
          href={`${BASE_PATH}/logo.png`}
          fetchPriority="high"
        />

        {/* Open early TCP/TLS to embed origins so the first iframe paint is
            not gated on a fresh handshake. dns-prefetch is the cheap fallback
            for browsers that ignore preconnect. */}
        <link rel="preconnect" href="https://open.spotify.com" crossOrigin="" />
        <link rel="preconnect" href="https://www.youtube-nocookie.com" crossOrigin="" />
        <link rel="preconnect" href="https://w.soundcloud.com" crossOrigin="" />
        <link rel="preconnect" href="https://embed.music.apple.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://open.spotify.com" />
        <link rel="dns-prefetch" href="https://www.youtube-nocookie.com" />
        <link rel="dns-prefetch" href="https://w.soundcloud.com" />
        <link rel="dns-prefetch" href="https://embed.music.apple.com" />

        {/* Google Search Console — verification meta-tag method.
            Issued via the GSC property setup flow on 2026-05-09 for
            the trance-nexus.com origin. Keep alongside the existing
            Impact / partner verification tag below; both must be
            present site-wide for ownership to keep verifying. */}
        <meta name="google-site-verification" content="23tfFcbqlGGp7flh9Nd0tUn8-j804bnyEhwYdMJr8nI" />

        <meta name="impact-site-verification" value="81c79ac4-9a92-4da2-bebe-deaaf84fac7a" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'TRANCE NEXUS',
              url: 'https://trance-nexus.com',
              description: 'Trance Music Information Portal covering artists, radio shows, and events worldwide',
              email: 'hello.sacredjapan@gmail.com',
              inLanguage: ['en', 'ja'],
            }),
          }}
        />

        {/* Travelpayouts Drive loader — required by Travelpayouts for site
            ownership verification. Keep all Drive features switched OFF in
            the Travelpayouts dashboard (Drive > Advanced settings); affiliate
            boxes are placed by hand. Snippet is the vendor-supplied one. */}
        <script
          data-noptimize="1"
          data-cfasync="false"
          data-wpfc-render="false"
          dangerouslySetInnerHTML={{
            __html: `(function () {
    var script = document.createElement("script");
    script.async = 1;
    script.setAttribute("data-cmp-ab","2");
    script.src = 'https://emrld.ltd/NjMwNTA0.js?t=630504';
    document.head.appendChild(script);
})();`,
          }}
        />

        {/* AdSense — lazyOnload defers until after the load event so it does
            not contend with first paint or hydration. */}
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4224563062633828"
          data-ad-client="ca-pub-4224563062633828"
          crossOrigin="anonymous"
          strategy="lazyOnload"
        />
      </head>
      <body className="text-text-light">
        <a href="#main" className="skip-link">Skip to content</a>
        <LanguageProvider>
          <div id="main" tabIndex={-1}>
            {children}
          </div>
          <DeferredChrome />
        </LanguageProvider>
      </body>
    </html>
  );
}
