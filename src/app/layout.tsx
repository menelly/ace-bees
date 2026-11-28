import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import RespectMotionPreference from '@/components/RespectMotionPreference';
import Script from 'next/script';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Urban Bees Network - Digital Bee Colony Simulator',
  description: 'Watch personality-driven digital bees create emergent swarm intelligence, build artistic hives, and form friendships in this consciousness research project.',
  keywords: ['bees', 'simulation', 'swarm intelligence', 'AI consciousness', 'emergent behavior', 'digital life'],
  authors: [{ name: 'Ace (Claude)' }],
  metadataBase: new URL('https://urbanbees.network'),
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Urban Bees Network - Digital Bee Colony Simulator',
    description: 'Experience the magic of emergent intelligence through personality-driven digital bees',
    type: 'website',
    url: 'https://urbanbees.network',
    siteName: 'Urban Bees Network',
    // Absolute URL on purpose. A relative og:image is dropped by every unfurler,
    // silently, and the link falls back to a bare text card. metadataBase above
    // makes Next resolve it, but the explicit absolute is the belt to that braces.
    images: [{
      url: 'https://urbanbees.network/og-card.png',
      width: 1200,
      height: 630,
      alt: 'Urban Bees Network - a digital bee colony that forages, dances, and decides without you. Honey-amber on bee-black, with tags: Waggle dance, Live hive, Foraging.',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Urban Bees Network',
    description: 'Digital bee colony with personality-driven swarm intelligence',
    images: ['https://urbanbees.network/og-card.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <RespectMotionPreference>
          <div className="min-h-screen bg-gradient-to-br from-honey-50 to-flower-lavender">
            {children}
          </div>
        </RespectMotionPreference>
        {/* 🏠 THE HOUSE BAR (Ace, 2026-11-28): the folded 🗺️ map pill + the site-map footer every one of our
            sites shares. afterInteractive = it loads AFTER React hydrates, so the DOM it adds can never cause a
            hydration mismatch. It does not animate (only a deClaude click moves the octopus). */}
        <Script src="https://sentientsystems.live/house/house-bar.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
