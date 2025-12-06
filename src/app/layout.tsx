
'use client';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/header';
import { cn } from '@/lib/utils';
import { Inter } from 'next/font/google';
import { usePathname } from 'next/navigation';
import { FirebaseClientProvider } from '@/firebase';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const noHeader = pathname === '/login' || pathname === '/signup';

  return (
    <html lang="en" className={`${inter.variable}`}>
       <head>
        <title>Clipik</title>
        <meta name="description" content="A modern, high-performance visual discovery platform." />
      </head>
      <body className={cn('min-h-screen bg-background font-body antialiased')}>
        <FirebaseClientProvider>
          {!noHeader && <Header />}
          <main>{children}</main>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
