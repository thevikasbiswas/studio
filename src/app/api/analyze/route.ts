// src/app/api/analyze/route.ts
export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { analyzeMedia, AnalyzeMediaInput, AnalyzeResult } from '../../../ai/flows/analyze-media-flow';
import fetch from 'node-fetch';

function toDataUrl(buffer: Buffer, mimeType: string): string {
  return `data:${mimeType};base64,${buffer.toString('base64')}`;
}

async function getUrlAsDataUrl(url: string): Promise<string> {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Failed to fetch image from URL: ${url}. Status: ${response.statusText}`);
    }
    const contentType = response.headers.get('content-type');
    if (!contentType) {
        throw new Error('Could not determine content type from URL.');
    }
    const buffer = await response.buffer();
    return toDataUrl(buffer, contentType);
}


export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    let dataUrl: string;

    if (body.dataUrl) {
      dataUrl = body.dataUrl;
    } else if (body.imageUrl) {
      dataUrl = await getUrlAsDataUrl(body.imageUrl);
    } else {
      return NextResponse.json({ error: 'Provide imageUrl or dataUrl in the request body.' }, { status: 400 });
    }

    const input: AnalyzeMediaInput = { dataUrl };
    const result: AnalyzeResult = await analyzeMedia(input);
    
    return NextResponse.json(result);

  } catch (err: any) {
    console.error('[api/analyze] error:', err);
    let friendlyMessage = 'An unexpected error occurred during analysis.';
    if (err.message) {
        friendlyMessage = err.message;
    }
    
    if (err.cause?.message?.includes('API key not valid')) {
        friendlyMessage = 'The configured Google API key is invalid or has expired. Please check your .env file.';
    } else if (err.cause?.message?.includes('permission')) {
        friendlyMessage = `AI analysis permission denied. Please ensure the model is enabled and the API key has the correct permissions.`
    }

    return NextResponse.json({ error: friendlyMessage }, { status: 500 });
  }
}
