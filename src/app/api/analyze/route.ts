// src/app/api/analyze/route.ts  (temporary debug; node runtime required)
export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { GoogleAuth } from 'google-auth-library';
import fs from 'fs';
import os from 'os';
import path from 'path';

async function tryGetToken() {
  try {
    // If you have JSON in env var, write and use it (same trick used in main flow)
    const envKey = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
    if (envKey && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      const tmpPath = path.join(os.tmpdir(), `sa-${Date.now()}.json`);
      fs.writeFileSync(tmpPath, envKey, { mode: 0o600 });
      process.env.GOOGLE_APPLICATION_CREDENTIALS = tmpPath;
    }

    const auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
    const client = await auth.getClient();
    const token = await client.getAccessToken();
    return { ok: true, tokenSample: token?.token?.slice(0, 30) ?? null };
  } catch (e: any) {
    return { ok: false, error: String(e), stack: e?.stack?.toString?.() ?? null };
  }
}

export async function POST(req: Request) {
  console.log('[api/analyze-debug] invoked, envs:', {
    GOOGLE_APPLICATION_CREDENTIALS: !!process.env.GOOGLE_APPLICATION_CREDENTIALS,
    GOOGLE_SERVICE_ACCOUNT_KEY: !!process.env.GOOGLE_SERVICE_ACCOUNT_KEY,
    NODE_ENV: process.env.NODE_ENV,
  });

  const tokenResult = await tryGetToken();
  console.log('[api/analyze-debug] tokenResult:', tokenResult);

  return NextResponse.json({
    envSeen: {
      GOOGLE_APPLICATION_CREDENTIALS: !!process.env.GOOGLE_APPLICATION_CREDENTIALS,
      GOOGLE_SERVICE_ACCOUNT_KEY: !!process.env.GOOGLE_SERVICE_ACCOUNT_KEY,
    },
    tokenResult,
  });
}
