
'use client';

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from "@/firebase";
import { useEffect } from "react";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const viewCountsReset = localStorage.getItem('viewCountsReset');
      if (!viewCountsReset) {
        try {
          const existingPins = JSON.parse(localStorage.getItem('userPins') || '[]');
          const resetPins = existingPins.map(pin => ({
            ...pin,
            viewCount: 0,
          }));
          localStorage.setItem('userPins', JSON.stringify(resetPins));
          localStorage.setItem('viewCountsReset', 'true');
          console.log('All pin view counts have been reset to 0.');
        } catch (error) {
          console.error('Failed to reset pin view counts:', error);
        }
      }
    }
  }, []);

  return (
    <html lang="en">
      <head>
        <title>Pindown</title>
        <meta name="description" content="A Pinterest-like app." />
      </head>
      <body className={inter.className}>
        <FirebaseClientProvider>
          {children}
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
