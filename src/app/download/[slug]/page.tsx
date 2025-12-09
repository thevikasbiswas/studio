
'use server';

import React from 'react';
import DownloadPageContent from './page-client';


// This is a server component that renders the client component.
// This pattern is useful for passing server-side data to a client component,
// but in our case, the data is in localStorage, so we just pass the slug.
export default async function PinPage({ params }: { params: { slug: string } }) {
  
  return <DownloadPageContent slug={params.slug} />;
}
