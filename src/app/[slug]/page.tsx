
'use server';

import React, { Suspense } from 'react';
import { DownloadPageMain } from './page-client';
import { PageHeader } from '../page-client';

export default async function PinPage({ params }: { params: { slug: string } }) {
  
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PageHeader initialQuery="" />
      <Suspense fallback={
        <main className="w-full flex-1 flex items-center justify-center">
          <div className="w-full max-w-4xl mx-auto bg-gray-200 animate-pulse rounded-3xl h-[80vh] my-8"></div>
        </main>
      }>
        <DownloadPageMain slug={params.slug} />
      </Suspense>
    </div>
  );
}
