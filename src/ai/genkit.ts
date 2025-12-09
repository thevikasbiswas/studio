
'use server';
/**
 * @fileOverview Initializes and configures the Genkit AI framework.
 *
 * This file sets up the Genkit instance with necessary plugins, such as the
 * Google AI plugin for accessing Gemini models. It exports a single `ai` object
 * that should be used throughout the application to define and run AI flows,
 * rollbacks, and other generative AI tasks.
 */
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

// Initialize Genkit with the Google AI plugin.
// This configuration requires a `GEMINI_API_KEY` to be set in the environment.
export const ai = genkit({
  plugins: [
    googleAI(), // Enables access to Gemini models via an API key.
  ],
});
