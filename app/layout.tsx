import type { Metadata } from 'next';
import { Fraunces, Manrope, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { TopNav } from '@/components/TopNav';
import { ClientInit } from '@/components/ClientInit';

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-sans',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Flocus | Aesthetic Focus Dashboard',
  description: 'A calm, local-first focus dashboard for ADHD-friendly routines.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <body
        className={`${manrope.variable} ${fraunces.variable} ${jetbrains.variable} antialiased`}
      >
        <ThemeProvider>
          <ClientInit />
          <div className="min-h-screen bg-app">
            <TopNav />
            <main className="mx-auto w-full max-w-6xl px-6 pb-16 pt-8 sm:px-8">
              {children}
            </main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
