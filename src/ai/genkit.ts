
'use server';
/**
 * @fileOverview Initializes and configures the Genkit AI framework.
 *
 * This file sets up the Genkit instance with necessary plugins, such as the
 * Google AI plugin for accessing Gemini models. It exports a single `ai` object
 * that should be used throughout the application to define and run AI flows,
rollbacks, and other generative AI tasks.
 */
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

// Initialize Genkit with the Google AI plugin.
// This configuration allows the use of Google's Gemini models for generation.
// The GENAI_API_KEY environment variable must be set for this to work.
export const ai = genkit({
  plugins: [
    googleAI(), // Enables access to Google's generative AI models (e.g., Gemini).
  ],
  // Log developer-friendly errors and warnings.
  logLevel: 'debug',
  // Prevent Genkit from writing telemetry data.
  enableTelemetry: false,
});
