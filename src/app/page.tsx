
'use server';

import React, { Suspense } from 'react';
import { PageHeader, PageMain } from './page-client';

export default async function HomePage({ searchParams }: { searchParams: { q?: string } }) {
  const initialQuery = searchParams.q || '';
  
  return (
    <div className="flex flex-col h-screen w-full bg-white font-sans text-gray-900">
      <PageHeader initialQuery={initialQuery} />
      <Suspense fallback={
        <main className="flex-1 overflow-y-auto">
          <div className="px-4 pt-8 pb-12">
             <div className="py-16 text-center text-gray-500">
                <p>Loading content...</p>
              </div>
          </div>
        </main>
      }>
        <PageMain initialQuery={initialQuery} />
      </Suspense>
    </div>
  );
}

    