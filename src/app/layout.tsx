
'use client';

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from "@/firebase";
import { useEffect } from "react";
import { slugify } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const migrationCompleted = localStorage.getItem('slugMigrationV2');
      if (!migrationCompleted) {
        try {
          const allPins = JSON.parse(localStorage.getItem('userPins') || '[]');
          if (allPins.length > 0) {
            const updatedPins = [];
            const slugCounts = new Map();

            // Reverse to process oldest first and keep their slugs if possible
            for (const pin of allPins.reverse()) {
              let baseSlug = pin.slug || slugify(pin.title);
              let finalSlug = baseSlug;
              
              // Clean up old timestamp slugs if they exist
              const slugParts = baseSlug.split('-');
              const lastPart = slugParts[slugParts.length - 1];
              if (slugParts.length > 2 && !isNaN(parseInt(lastPart)) && parseInt(lastPart) > 1000000000) {
                 baseSlug = slugify(pin.title);
                 finalSlug = baseSlug;
              }
              
              let counter = slugCounts.get(baseSlug) || 0;
              if (counter > 0) {
                  finalSlug = `${baseSlug}-${counter}`;
              }
              
              updatedPins.push({ ...pin, slug: finalSlug });
              slugCounts.set(baseSlug, counter + 1);
            }
            
            // Reverse again to restore original order
            localStorage.setItem('userPins', JSON.stringify(updatedPins.reverse()));
            console.log('Successfully migrated and fixed duplicate slugs.');
          }
          
          localStorage.setItem('slugMigrationV2', 'true');
        } catch (error) {
          console.error('Failed to migrate slugs:', error);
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
