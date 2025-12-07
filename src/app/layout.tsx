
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
      // This will clear all pins from local storage.
      // We'll use a flag to ensure it only runs once.
      const storageCleared = localStorage.getItem('storageCleared');
      if (!storageCleared) {
        try {
          localStorage.removeItem('userPins');
          localStorage.removeItem('viewCountsReset'); // Also clear the old reset flag
          localStorage.setItem('storageCleared', 'true');
          console.log('Browser storage for pins has been cleared.');
          // Optional: Force a reload to reflect changes immediately.
          window.location.reload();
        } catch (error) {
          console.error('Failed to clear browser storage:', error);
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
