
'use server';

import React, { Suspense } from 'react';
import { DownloadPageHeader, DownloadPageMain } from './page-client';


export default async function PinPage({ params }: { params: { slug: string } }) {
  
  return (
    <div className="min-h-screen bg-white">
      <DownloadPageHeader slug={params.slug} />
      <Suspense fallback={
        <main className="w-full">
            <div className="w-full max-w-6xl mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden mt-8 mb-16 h-[85vh]">
                <div className="flex items-center justify-center h-full">
                    <p>Loading media...</p>
                </div>
            </div>
        </main>
      }>
        <DownloadPageMain slug={params.slug} />
      </Suspense>
    </div>
  );
}
