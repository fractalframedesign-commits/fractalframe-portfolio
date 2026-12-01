import './globals.css';

import { MotionConfig } from 'motion/react';
import type { Metadata } from 'next';
import { Caveat, Inter, Source_Serif_4 } from 'next/font/google';
import { NuqsAdapter } from 'nuqs/adapters/next/app';

import DrawingInspector from '@/components/drawing/drawing-inspector';
import { THEMES } from '@/components/drawing/drawing-theme';
import Footer from '@/components/layout/footer';
import Navbar from '@/components/layout/navbar';
import { NavigationProvider } from '@/components/providers/navigation-provider';
import { StyleGlideProvider } from '@/components/providers/styleglide-provider';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { TooltipProvider } from '@/components/ui/tooltip';
import { APPEARANCE_SCRIPT } from '@/lib/appearance';
import { getSiteUrl } from '@/lib/site';

const sourceSerif4 = Source_Serif_4({
  subsets: ['latin'],
  variable: '--font-source-serif',
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  display: 'optional', // don't swap — use fallback if font not ready on first paint
  preload: true,
  adjustFontFallback: true, // size-adjust the fallback to match Source Serif 4 metrics
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

// Handwritten section titles (SectionTitle) only
const caveat = Caveat({
  subsets: ['latin'],
  variable: '--font-caveat',
  weight: ['500'],
  display: 'swap',
});

const siteTitle = 'Kiran Pingle';
const siteDescription =
  'Portfolio of Kiran Pingle — Product Design Director and Design Engineer with 18+ years of experience building products that are as clear to use as they are to look at.';

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: siteTitle,
    template: `%s | ${siteTitle}`,
  },
  description: siteDescription,
  keywords: [
    'Next.js',
    'React',
    'TypeScript',
    'TailwindCSS',
    'Portfolio',
    'Product Design Director',
    'Product Designer',
    'Design Engineer',
    'Web Development',
  ],
  authors: [{ name: 'Kiran Pingle' }],
  creator: 'Kiran Pingle',
  publisher: 'Kiran Pingle',
  manifest: '/favicon/site.webmanifest',
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      {
        url: '/favicon/kiran-pingle-96.png',
        sizes: '96x96',
        type: 'image/png',
      },
      {
        url: '/favicon/kiran-pingle-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
    apple: [
      {
        url: '/favicon/kiran-pingle-180.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
    shortcut: [{ url: '/favicon/kiran-pingle-96.png', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: getSiteUrl(),
    siteName: siteTitle,
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 600,
        alt: siteTitle,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    images: ['/og-image.jpg'],
    creator: '@kiranpingle',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Applies the saved Appearance choices before the first paint */}
        <script dangerouslySetInnerHTML={{ __html: APPEARANCE_SCRIPT }} />
      </head>
      <body
        suppressHydrationWarning
        className={`flex min-h-screen flex-col antialiased overflow-x-hidden ${inter.variable} ${sourceSerif4.variable} ${caveat.variable}`}
      >
        {/* Global dot grid background */}
        <div
          className="bg-dot-grid pointer-events-none fixed inset-0 -z-10"
          aria-hidden="true"
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          themes={THEMES}
          disableTransitionOnChange
        >
          <MotionConfig reducedMotion="user">
            <NuqsAdapter>
              <TooltipProvider delayDuration={300}>
                <NavigationProvider>
                  <StyleGlideProvider />

                  {/* First focusable element: lets keyboard users jump past the menu */}
                  <a
                    href="#content"
                    className="bg-background text-foreground focus-visible:ring-ring sr-only z-60 rounded-md px-4 py-2 focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:start-3 focus-visible:ring-2"
                  >
                    Skip to content
                  </a>
                  <Navbar />
                  <main id="content" className="flex-1 pt-16 md:pt-0">
                    {children}
                  </main>
                  <Footer />

                  {/* Fixed bottom fade for premium feel */}
                  <div
                    className="pointer-events-none fixed right-0 bottom-0 left-0 z-30 h-10 md:h-16"
                    aria-hidden="true"
                  >
                    <div className="from-background/50 h-full w-full bg-linear-to-t to-transparent" />
                  </div>

                  <DrawingInspector />
                </NavigationProvider>
              </TooltipProvider>
            </NuqsAdapter>
          </MotionConfig>
        </ThemeProvider>
      </body>
    </html>
  );
}
