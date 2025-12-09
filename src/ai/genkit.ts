
'use server';
/**
 * @fileOverview Initializes and configures the Genkit AI framework.
 *
 * This file sets up the Genkit instance with necessary plugins, such as the
 * Vertex AI plugin for accessing open models. It exports a single `ai` object
 * that should be used throughout the application to define and run AI flows.
 */
import { genkit } from 'genkit';
import { vertexAI } from '@genkit-ai/vertexai';

// Initialize Genkit with the Vertex AI plugin.
// This configuration enables access to open models like Gemma without an API key.
export const ai = genkit({
  plugins: [
    vertexAI(), // Enables access to models hosted on Vertex AI.
  ],
});
