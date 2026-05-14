import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';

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
        <Sidebar />
        <TopBar />
        <main className="ml-[240px] mt-9 min-h-[calc(100vh-36px)] p-6">
          {children}
        </main>
      </body>
    </html>
  );
}
