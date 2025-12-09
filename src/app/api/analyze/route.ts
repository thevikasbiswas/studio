// src/app/api/analyze/route.ts
export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { analyzeMedia } from '../../../ai/flows/analyze-media-flow';
import fetch from 'node-fetch';

console.log('[api/analyze] start handler, GOOGLE_APPLICATION_CREDENTIALS=', !!process.env.GOOGLE_APPLICATION_CREDENTIALS, 'HAS_KEY_VAR=', !!process.env.GOOGLE_SERVICE_ACCOUNT_KEY);

function parseDataUrl(dataUrl: string): { mime: string; buffer: Buffer } {
  const match = dataUrl.match(/^data:(.+);base64,(.+)$/);
  if (!match) throw new Error('Invalid data URI.');
  const mime = match[1];
  const b64 = match[2];
  const buf = Buffer.from(b64, 'base64');
  return { mime, buffer: buf };
}

export async function POST(req: Request) {
  console.log('[api/analyze] start handler, GOOGLE_APPLICATION_CREDENTIALS=', !!process.env.GOOGLE_APPLICATION_CREDENTIALS, 'HAS_KEY_VAR=', !!process.env.GOOGLE_SERVICE_ACCOUNT_KEY);
  try {
    const contentType = req.headers.get('content-type') || '';

    let imageBuffer: Buffer | null = null;

    if (contentType.includes('application/json')) {
      const body = await req.json();
      if (body.imageUrl) {
        const resp = await fetch(body.imageUrl);
        if (!resp.ok) return NextResponse.json({ error: 'Failed to fetch imageUrl' }, { status: 400 });
        const arr = new Uint8Array(await resp.arrayBuffer());
        imageBuffer = Buffer.from(arr);
      } else if (body.dataUrl) {
        const { buffer } = parseDataUrl(body.dataUrl);
        imageBuffer = buffer;
      } else {
        return NextResponse.json({ error: 'Provide imageUrl or dataUrl' }, { status: 400 });
      }
    } else if (contentType.includes('multipart/form-data')) {
      return NextResponse.json(
        { error: 'multipart/form-data not supported in this route. Send JSON with dataUrl or imageUrl.' },
        { status: 400 }
      );
    } else {
      return NextResponse.json({ error: 'Unsupported content-type' }, { status: 400 });
    }

    if (!imageBuffer) return NextResponse.json({ error: 'No image buffer created' }, { status: 400 });

    const result = await analyzeMedia(imageBuffer);
    return NextResponse.json(result);
  } catch (err: any) {
    console.error('[api/analyze] error:', err);
    // Attempt to parse the nested error message from Vertex
    let friendlyMessage = err.message || String(err);
    try {
      const match = friendlyMessage.match(/\{.*\}/);
      if (match) {
        const errorJson = JSON.parse(match[0]);
        if (errorJson.error?.message) {
            friendlyMessage = `Vertex API error: ${errorJson.error.code} ${errorJson.error.status}. Please ensure the Vertex AI API is enabled in your Google Cloud project.`;
        }
      }
    } catch {
      // Parsing failed, use the original message
    }
    return NextResponse.json({ error: friendlyMessage }, { status: 500 });
  }
}
