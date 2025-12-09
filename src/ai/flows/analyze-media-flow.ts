
'use server';
/**
 * @fileOverview An AI flow for analyzing media content.
 *
 * - analyzeMedia: A function that takes a media file (image or video) and
 *   returns a generated title, description, and relevant tags.
 * - AnalyzeMediaInput: The Zod schema for the input to the analyzeMedia function.
 * - AnalyzeMediaOutput: The Zod schema for the output of the analyzeMedia function.
 */
import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { vertexAI } from '@genkit-ai/vertexai';

// Define the Zod schema for the input.
// The input is an object containing the media as a Base64 encoded data URI.
export const AnalyzeMediaInputSchema = z.object({
  mediaDataUri: z
    .string()
    .describe(
      "A media file (image or video) as a data URI. Must include a MIME type and Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeMediaInput = z.infer<typeof AnalyzeMediaInputSchema>;


// Define the Zod schema for the output.
// The output will be a structured object with title, description, and tags.
export const AnalyzeMediaOutputSchema = z.object({
  title: z.string().describe('A creative and concise title for the media (max 10 words).'),
  description: z.string().describe('A compelling and descriptive summary of the media content (20-40 words).'),
  tags: z.array(z.string()).describe('An array of 5 to 10 relevant keywords or tags, in lowercase.'),
});
export type AnalyzeMediaOutput = z.infer<typeof AnalyzeMediaOutputSchema>;


/**
 * An asynchronous function that exposes the AI flow. It takes the media input,
 * runs the analysis flow, and returns the structured output.
 * @param input The media to analyze, conforming to the AnalyzeMediaInput schema.
 * @returns A promise that resolves to the analysis result.
 */
export async function analyzeMedia(input: AnalyzeMediaInput): Promise<AnalyzeMediaOutput> {
  return analyzeMediaFlow(input);
}


// Define the prompt with input and output schemas.
const analyzeMediaPrompt = ai.definePrompt({
  name: 'analyzeMediaPrompt',
  input: { schema: AnalyzeMediaInputSchema },
  output: { schema: AnalyzeMediaOutputSchema },
  prompt: `You are an expert media analyst for a stock photo and video website. Your task is to analyze the provided media and generate a title, description, and tags that are optimized for search and user engagement.

  Instructions:
  1.  **Title**: Create a creative, SEO-friendly title with a maximum of 10 words.
  2.  **Description**: Write a compelling and descriptive summary of what is happening in the media. It should be between 20 and 40 words.
  3.  **Tags**: Generate a list of 5 to 10 relevant keywords/tags. Tags should be lowercase and relevant to the content, theme, and potential use cases.

  Media to analyze: {{media url=mediaDataUri}}
  `,
});

// Define the main AI flow.
// This flow takes the media input, invokes the prompt, and returns the result.
const analyzeMediaFlow = ai.defineFlow(
  {
    name: 'analyzeMediaFlow',
    inputSchema: AnalyzeMediaInputSchema,
    outputSchema: AnalyzeMediaOutputSchema,
  },
  async (input) => {
    // Force the flow to use the gemma-2b-it model from Vertex AI.
    // This model does not require an external API key.
    const { output } = await ai.prompt(analyzeMediaPrompt)
      .run(input, { model: vertexAI.model('gemma-2b-it') });

    if (!output) {
      throw new Error('AI model did not return a valid output.');
    }
    
    return output;
  }
);
