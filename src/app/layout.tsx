
'use client';

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from "@/firebase";
import { useEffect, useState } from "react";
import { slugify } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"] });

// Define a simple type for our settings
interface SiteSettings {
  name?: string;
  title?: string;
  description?: string;
  favicon?: string;
  logo?: string;
  loadingAnimation?: string;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, setSettings] = useState<SiteSettings>({});
  const [isAppLoading, setIsAppLoading] = useState(true);

  useEffect(() => {
    // This effect runs on the client to apply settings from localStorage
    if (typeof window !== 'undefined') {
      const savedSettings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
      setSettings(savedSettings);

      if (savedSettings.name) {
        document.title = savedSettings.name;
      }

      // Update meta description
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', savedSettings.description || 'A Pinterest-like app.');

      // Update favicon
      let faviconLink = document.querySelector('link[rel="icon"]');
      if (!faviconLink) {
        faviconLink = document.createElement('link');
        faviconLink.setAttribute('rel', 'icon');
        document.head.appendChild(faviconLink);
      }
      faviconLink.setAttribute('href', savedSettings.favicon || '/favicon.ico');

      // Simulate app loading
      const timer = setTimeout(() => {
        setIsAppLoading(false);
      }, 1500); // Adjust time as needed

      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    // Slug migration logic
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

  const renderLoadingScreen = () => {
    if (settings.loadingAnimation) {
      return (
        <img
          src={settings.loadingAnimation}
          alt="Loading..."
          className="h-24 w-24 object-contain"
        />
      );
    }
    return (
      <div className="h-16 w-16 animate-spin rounded-full border-4 border-solid border-red-600 border-r-transparent" role="status"></div>
    );
  };

  return (
    <html lang="en">
      <head>
        {/* The title and meta description will be dynamically updated by the useEffect hook */}
        <title>{settings.title || 'Pindown'}</title>
        <meta name="description" content={settings.description || "A Pinterest-like app."} />
      </head>
      <body className={inter.className}>
        {isAppLoading && (
          <div className="fixed inset-0 bg-background z-[200] flex items-center justify-center transition-opacity duration-500 animate-out fade-out">
            {renderLoadingScreen()}
          </div>
        )}
        <FirebaseClientProvider>
          {children}
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}

    