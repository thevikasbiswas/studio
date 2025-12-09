
'use server';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { Download, Search, Heart, Send, ArrowDownToLine, Eye } from 'lucide-react';
import { notFound } from 'next/navigation';
import { slugify } from '@/lib/utils';
import DownloadPageContent from './page-client';

// This is a server component that renders the client component.
// This pattern is useful for passing server-side data to a client component.
export default async function PinPage({ params }: { params: { slug: string } }) {
  
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-background z-[200] flex items-center justify-center"></div>}>
      <DownloadPageContent slug={params.slug} />
    </Suspense>
  );
}
