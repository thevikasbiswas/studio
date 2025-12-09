
'use server';

import React, { Suspense } from 'react';
import HomePageContent from './page-client';

// Define the structure of a Pin
interface Pin {
  id: string;
  slug: string;
  title: string;
  description: string;
  tags: string[];
  imageUrl: string;
  mediaType: 'image' | 'video';
  viewCount?: number;
}

// This is a server component that renders the client component.
// It fetches initial data (which we can't do from localStorage on the server)
// and passes it down. The client component will then hydrate and handle interactions.
// For this app, since all data is in localStorage, we can't pre-fetch on the server.
// So, we'll render the client component which will fetch from localStorage.
// This structure is now set up for a future where data could come from a database.
export default async function HomePage({ searchParams }: { searchParams: { q?: string } }) {
  const initialQuery = searchParams.q || '';
  
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-background z-[200] flex items-center justify-center"></div>}>
      <HomePageContent initialQuery={initialQuery} />
    </Suspense>
  );
}
