// src/ai/flows/analyze-media-flow.ts
'use server';

import { GoogleAuth } from 'google-auth-library';
import fetch from 'node-fetch';
import fs from 'fs';
import os from 'os';
import path from 'path';

export type AnalyzeResult = {
  title: string;
  description: string;
  tags: string[]; // normalized strings
};

const LOCATION = process.env.VERTEX_LOCATION || 'us-central1';
const PROJECT = process.env.GOOGLE_CLOUD_PROJECT || 'studio-9226418698-b6678';
const MODEL = 'gemma-2b-it';

async function getAccessToken(): Promise<string> {
  // If your host can't mount a file, set GOOGLE_SERVICE_ACCOUNT_KEY to the full JSON string secret.
  const envKey = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;

  // If we received a JSON string in env, write it to a secure temp file for GoogleAuth to use.
  if (envKey && !credPath) {
    try {
      const tmpPath = path.join(os.tmpdir(), `sa-${Date.now()}.json`);
      fs.writeFileSync(tmpPath, envKey, { mode: 0o600 });
      process.env.GOOGLE_APPLICATION_CREDENTIALS = tmpPath;
      console.log('[getAccessToken] wrote temp SA key to', tmpPath);
    } catch (e) {
      console.error('[getAccessToken] failed to write temp SA key', e);
    }
  }

  const auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
  const client = await auth.getClient();
  const tokenResp = await client.getAccessToken();
  if (!tokenResp || !tokenResp.token) {
    throw new Error('Failed to obtain access token via ADC. Check GOOGLE_APPLICATION_CREDENTIALS or GOOGLE_SERVICE_ACCOUNT_KEY.');
  }
  return tokenResp.token;
}

/**
 * analyzeMedia expects a Buffer of image bytes. Keep it server-side only.
 */
export async function analyzeMedia(imageBuffer: Buffer): Promise<AnalyzeResult> {
  if (!PROJECT) throw new Error('Missing project environment variable.');

  const token = await getAccessToken();

  // Vertex generative `predict` style URL for publisher/google models
  const url = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT}/locations/${LOCATION}/publishers/google/models/${MODEL}:predict`;

  // Model prompt - ask for strict JSON so parsing is reliable
  const instruction = `
You will receive an image. Return a strict JSON object with exactly: 
{ "title": "<10-15 words>", "description": "<15-30 words>", "tags": ["tag1","tag2", ..., "tag10"] }
The title should be 10-15 words.
The description should be 15-30 words.
Provide 5-10 relevant tags.
Do not provide any text outside the JSON.
Analyze subject, scene, style, mood, and likely use case.
`;

  const instance = {
    prompt: instruction,
    image: {
      bytesBase64: imageBuffer.toString('base64'),
    },
  };

  const body = {
    instances: [instance],
    parameters: {
      temperature: 0.1,
      maxOutputTokens: 512,
    },
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const json = await res.json().catch((e: any) => {
    // Log the raw text if JSON parsing fails, which is helpful for debugging.
    console.error('[Vertex] Failed to parse JSON response. Raw text:', res.body ? (res.body as any).read() : 'empty');
    throw new Error(`Vertex response parse failure: ${String(e)}`);
  });

  if (!res.ok) {
    // Include Vertex error details for debugging
    console.error('[Vertex] API error response:', JSON.stringify(json, null, 2));
    throw new Error(`Vertex API error: ${res.status} ${JSON.stringify(json)}`);
  }
  
  console.log('[Vertex] Full API response:', JSON.stringify(json, null, 2));


  const prediction = json.predictions?.[0] ?? json;
  let modelText = '';

  if (prediction?.content) modelText = prediction.content;
  else modelText = JSON.stringify(prediction);

  // Extract JSON object inside modelText
  const match = String(modelText).match(/\{[\s\S]*\}/);
  if (!match) {
    throw new Error(`Model output did not include a JSON object. Output: ${modelText}`);
  }

  let parsed: any;
  try {
    parsed = JSON.parse(match[0]);
  } catch (e: any) {
    throw new Error(`Failed to parse JSON from model output: ${String(e)}. Raw: ${match[0]}`);
  }

  return {
    title: (parsed.title || '').trim(),
    description: (parsed.description || '').trim(),
    tags: Array.isArray(parsed.tags) ? parsed.tags.map((t: any) => String(t).trim()) : [],
  };
}
