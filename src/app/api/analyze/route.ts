import { NextRequest, NextResponse } from 'next/server';
import { analyzeMedia } from '@/ai/flows/analyze-media-flow';
import fetch from 'node-fetch';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageUrl } = body;

    if (!imageUrl) {
      return NextResponse.json({ error: 'imageUrl is required' }, { status: 400 });
    }

    let imageBuffer: Buffer;

    // Check if imageUrl is a data URI
    if (imageUrl.startsWith('data:')) {
        const base64Data = imageUrl.split(',')[1];
        if (!base64Data) {
            return NextResponse.json({ error: 'Invalid data URI' }, { status: 400 });
        }
        imageBuffer = Buffer.from(base64Data, 'base64');
    } else {
        // Otherwise, assume it's a fetchable URL
        const imgRes = await fetch(imageUrl);
        if (!imgRes.ok) {
            return NextResponse.json({ error: 'Failed to fetch image from URL' }, { status: 400 });
        }
        const arrayBuffer = await imgRes.arrayBuffer();
        imageBuffer = Buffer.from(arrayBuffer);
    }
    
    const analysisResult = await analyzeMedia(imageBuffer);

    return NextResponse.json(analysisResult, { status: 200 });

  } catch (err: any) {
    console.error('[API/ANALYZE] Error:', err);
    return NextResponse.json({ error: err.message || 'An internal server error occurred' }, { status: 500 });
  }
}
