// src/ai/flows/analyze-media-flow.ts
'use server';
/**
 * @fileOverview An AI flow for analyzing images to generate metadata.
 *
 * - analyzeMedia - A function that takes an image and returns a title, description, and tags.
 * - AnalyzeMediaInput - The input type for the analyzeMedia function.
 * - AnalyzeResult - The return type for the analyzeMedia function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { defineFlow, definePrompt } from 'genkit';
import { geminiProVision } from '@genkit-ai/google-genai';

// Define the input schema for the analysis flow
const AnalyzeMediaInputSchema = z.object({
  dataUrl: z
    .string()
    .describe(
      "A media file (image or video) as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeMediaInput = z.infer<typeof AnalyzeMediaInputSchema>;

// Define the output schema for the analysis flow
const AnalyzeResultSchema = z.object({
  title: z.string().describe('A creative and engaging title for the media, between 10-15 words.'),
  description: z.string().describe('A compelling description for the media, between 15-30 words.'),
  tags: z.array(z.string()).describe('An array of 5-10 relevant lowercase tags.'),
});
export type AnalyzeResult = z.infer<typeof AnalyzeResultSchema>;


// Define the prompt that will be sent to the AI model
const analysisPrompt = definePrompt({
  name: 'mediaAnalysisPrompt',
  model: geminiProVision,
  input: { schema: AnalyzeMediaInputSchema },
  output: { schema: AnalyzeResultSchema },
  prompt: `
    You will receive an image. Return a strict JSON object with exactly: 
    { "title": "<10-15 words>", "description": "<15-30 words>", "tags": ["tag1","tag2", ..., "tag10"] }
    The title should be 10-15 words.
    The description should be 15-30 words.
    Provide 5-10 relevant tags.
    Do not provide any text outside the JSON.
    Analyze subject, scene, style, mood, and likely use case.

    Media: {{media url=dataUrl}}
  `,
});

// Define the main flow for analyzing media
const analyzeMediaFlow = defineFlow(
  {
    name: 'analyzeMediaFlow',
    inputSchema: AnalyzeMediaInputSchema,
    outputSchema: AnalyzeResultSchema,
  },
  async (input) => {
    const { output } = await analysisPrompt(input);
    if (!output) {
      throw new Error('Analysis failed to produce an output.');
    }
    return output;
  }
);

/**
 * Executes the media analysis flow.
 * This is the exported function that will be called by the API route.
 * @param {AnalyzeMediaInput} input - The media data to analyze.
 * @returns {Promise<AnalyzeResult>} The analysis result.
 */
export async function analyzeMedia(input: AnalyzeMediaInput): Promise<AnalyzeResult> {
  return analyzeMediaFlow(input);
}
