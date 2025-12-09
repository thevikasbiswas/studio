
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
import { vertexAI } from '@genkit-ai/vertexai';

// Initialize Genkit with the Vertex AI plugin.
// This configuration allows the use of models like Gemma that do not require
// an external API key.
export const ai = genkit({
  plugins: [
    vertexAI(), // Enables access to models like Gemma on Vertex AI.
  ],
});
