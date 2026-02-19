'use server';
/**
 * @fileOverview A flow that generates daily social media post suggestions for Nejat Pro.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GeneratePostsInputSchema = z.object({
  channel: z.string().describe('The target social media channel (e.g., Instagram, LinkedIn, Facebook).'),
  topic: z.string().optional().describe('Optional specific topic for today (e.g., Ramadan, Patience, Prayer Times).'),
});
export type GeneratePostsInput = z.infer<typeof GeneratePostsInputSchema>;

const PostSuggestionSchema = z.object({
  text: z.string().describe('The social media post content.'),
  imagePrompt: z.string().describe('A prompt for an image generation model to create a visual for this post.'),
});

const GeneratePostsOutputSchema = z.object({
  suggestions: z.array(PostSuggestionSchema).describe('An array of 3 generated post suggestions.'),
});
export type GeneratePostsOutput = z.infer<typeof GeneratePostsOutputSchema>;

const postPrompt = ai.definePrompt({
  name: 'generateSocialPostsPrompt',
  input: { schema: GeneratePostsInputSchema },
  output: { schema: GeneratePostsOutputSchema },
  prompt: `You are the creative social media manager for "Nejat Pro", a premier digital Islamic companion app.
  
  Nejat Pro Brand Profile:
  - Industry: Islamic Technology / Spiritual Wellness
  - Mission: To accompany believers on their spiritual journey through knowledge, community, and innovative AI technology.
  - Tone: Compassionate, professional, inspiring, and reliable.
  - Core Features: Quran, Hadith, Prayer Times, Qibla, AI Supplication Generator, AI Scholar.

  Task:
  Generate exactly 3 engaging daily post suggestions for {{{channel}}}.
  {{#if topic}}Specific focus for today: {{{topic}}}{{/if}}

  Instructions:
  1. Post 1: A spiritual reminder (Quran verse or Hadith) with a practical life application.
  2. Post 2: Feature spotlight - highlight how a specific Nejat Pro tool helps in daily life.
  3. Post 3: Community growth - invite reflection or engagement.
  4. For each post, provide a detailed image generation prompt. Use elegant Islamic aesthetics: soft lighting, high-quality photography, or clean modern design.
  5. Character count should be optimized for {{{channel}}}.
  6. Return ONLY the structured JSON output.
  `,
});

const generateSocialPostsFlow = ai.defineFlow(
  {
    name: 'generateSocialPostsFlow',
    inputSchema: GeneratePostsInputSchema,
    outputSchema: GeneratePostsOutputSchema,
  },
  async (input) => {
    try {
      const { output } = await postPrompt(input);
      if (!output || !output.suggestions || output.suggestions.length === 0) {
        throw new Error("Die KI hat keine Vorschläge generiert. Bitte versuchen Sie es erneut.");
      }
      return output;
    } catch (error) {
      console.error("Genkit Flow Error:", error);
      throw new Error("KI-Fehler: Der Inhalt konnte aufgrund von Sicherheitsfiltern oder Zeitüberschreitungen nicht generiert werden.");
    }
  }
);

export async function generateSocialPosts(input: GeneratePostsInput): Promise<GeneratePostsOutput> {
  return generateSocialPostsFlow(input);
}
