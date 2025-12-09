
export const runtime = 'nodejs'; // Force Node.js runtime

import { NextResponse, NextRequest } from 'next/server';
import { analyzeMedia } from '@/ai/flows/analyze-media-flow';
import fetch from 'node-fetch';

function parseDataUrl(dataUrl: string): { mime: string; buffer: Buffer } {
  const match = dataUrl.match(/^data:(.+);base64,(.+)$/);
  if (!match) throw new Error('Invalid data URI.');
  const mime = match[1];
  const b64 = match[2];
  const buf = Buffer.from(b64, 'base64');
  return { mime, buffer: buf };
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';

    let imageBuffer: Buffer | null = null;
    const body = await req.json();

    // Accept either a public URL or a data URI
    if (body.imageUrl) {
        if(body.imageUrl.startsWith('data:')) {
            const { buffer } = parseDataUrl(body.imageUrl);
            imageBuffer = buffer;
        } else {
            const resp = await fetch(body.imageUrl);
            if (!resp.ok) return NextResponse.json({ error: 'Failed to fetch imageUrl' }, { status: 400 });
            const arr = new Uint8Array(await resp.arrayBuffer());
            imageBuffer = Buffer.from(arr);
        }
    } else {
        return NextResponse.json({ error: 'Provide imageUrl' }, { status: 400 });
    }
    
    if (!imageBuffer) return NextResponse.json({ error: 'No image buffer created' }, { status: 400 });

    const result = await analyzeMedia(imageBuffer);
    return NextResponse.json(result);

  } catch (err: any) {
    console.error('[api/analyze] error:', err);
    // Expose helpful message in response for debugging (remove in prod)
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
