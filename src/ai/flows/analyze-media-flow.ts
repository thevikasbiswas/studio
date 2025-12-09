
'use server';

import { GoogleAuth } from "google-auth-library";

type AnalyzeResult = {
  title: string;
  description: string;
  tags: string[]; // normalized
};

// This is a server-side function. It will not run in the browser.
const LOCATION = "us-central1"; 
const PROJECT_ID = process.env.GCP_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "studio-9226418698-b6678";
const MODEL = "gemma-2b-it";

async function getAccessToken(): Promise<string> {
  const auth = new GoogleAuth({
    scopes: ["https://www.googleapis.com/auth/cloud-platform"],
  });
  const client = await auth.getClient();
  const tokenResponse = await client.getAccessToken();
  if (!tokenResponse || !tokenResponse.token) throw new Error("Failed to obtain access token for Vertex AI.");
  return tokenResponse.token;
}

/**
 * Send image bytes + a system prompt to Vertex AI generative endpoint.
 * This function MUST run on the server.
 * @param imageBuffer A Buffer containing the image data.
 * @returns A promise that resolves to the analysis result.
 */
export async function analyzeMedia(imageBuffer: Buffer): Promise<AnalyzeResult> {
  if (!PROJECT_ID) {
      throw new Error("Google Cloud Project ID is not configured. Set GCP_PROJECT or GOOGLE_CLOUD_PROJECT environment variables.");
  }
    
  const token = await getAccessToken();

  const url = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT_ID}/locations/${LOCATION}/publishers/google/models/${MODEL}:predict`;

  const prompt = `
You are an expert media analyst for a stock photo and video website. Your task is to analyze the provided media and generate a title, description, and tags that are optimized for search and user engagement.
Output a strict JSON object with exactly these fields:
{
  "title": "<A creative, SEO-friendly title with a maximum of 10 words>",
  "description": "<A compelling and descriptive summary of what is happening in the media. It should be between 20 and 40 words.>",
  "tags": ["<tag1>", "<tag2>", "<tag3>", "<tag4>", "<tag5>"]
}
Do not add any commentary, formatting, or code fences around the JSON.
Analyze the attached image for its subject, style, mood, notable objects, and likely use-cases.
`;

  const imageB64 = imageBuffer.toString("base64");

  const body = {
    instances: [
      {
        prompt: prompt,
        image: {
            bytesBase64Encoded: imageB64
        }
      },
    ],
    parameters: {
      maxOutputTokens: 512,
      temperature: 0.3,
    },
  };

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error("Vertex AI call failed:", response.status, errorBody);
    throw new Error(`Vertex AI call failed: ${response.status}. Check server logs for details.`);
  }

  const json = await response.json();
  
  let textResult = "";
  try {
    if (json.predictions?.[0]?.content) {
      textResult = json.predictions[0].content;
    } else {
        console.error("Could not find 'content' in Vertex AI response:", json);
        throw new Error("Model response did not contain expected 'content' field.");
    }
  } catch (e) {
    console.error("Error parsing Vertex AI response:", e);
    throw new Error("Could not parse Vertex AI response.");
  }

  const jsonMatch = textResult.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    console.error("Model output did not contain a JSON object. Raw output:", textResult);
    throw new Error("Model output was not valid JSON.");
  }

  try {
    const parsed = JSON.parse(jsonMatch[0]);
    return {
      title: String(parsed.title || "").trim(),
      description: String(parsed.description || "").trim(),
      tags: Array.isArray(parsed.tags) ? parsed.tags.map((t: any) => String(t).trim()) : [],
    };
  } catch(e) {
    console.error("Failed to parse JSON from model output:", e);
    throw new Error("Failed to parse JSON from model output.");
  }
}
