import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import CommandPalette from '@/components/layout/CommandPalette';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Glimmora MacroMind | AGI Financial Intelligence',
  description:
    'AGI-powered global financial intelligence platform. Real-time market analysis, scenario simulation, and knowledge graph exploration.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body suppressHydrationWarning className={`${inter.className} min-h-full bg-[var(--bg-primary)] text-[var(--text-primary)]`}>
        {/* Skip link for keyboard users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[120] focus:rounded-md focus:border focus:border-[var(--accent-orange)] focus:bg-white focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-[var(--text-primary)] focus:shadow-lg"
        >
          Skip to content
        </a>

        <CommandPalette>
          <Sidebar />
          <TopBar />
          <main
            id="main-content"
            className="ml-0 lg:ml-[240px] mt-9 min-h-[calc(100vh-36px)] p-4 md:p-6 lg:p-8"
          >
            <div className="mx-auto max-w-[1600px]">
              {children}
            </div>
          </main>
        </CommandPalette>
      </body>
    </html>
  );
}
