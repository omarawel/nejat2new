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
  - Core Features: Full Quran with translations, authentic Hadith collections, precise Prayer Times, Qibla compass, AI-powered Supplication (Dua) Generator, and an AI Scholar for questions.
  - Tone: Compassionate, professional, inspiring, and reliable.
  - Target Audience: Global Muslim community looking for high-quality digital religious tools.

  Task:
  Generate 3 engaging daily post suggestions for {{{channel}}}.
  {{#if topic}}Specific focus for today: {{{topic}}}{{/if}}

  Instructions:
  1. Craft messages that resonate deeply with the spiritual needs of Muslims. 
  2. One post should focus on a spiritual reminder (Koran/Hadith), one on a useful feature of the Nejat Pro app, and one on community/growth.
  3. For each post, provide a detailed image generation prompt. The images should use Islamic aesthetics: elegant geometric patterns, soft lighting, high-quality photography, or clean modern design.
  4. Ensure the character count and style are perfect for {{{channel}}}.
  `,
});

const generateSocialPostsFlow = ai.defineFlow(
  {
    name: 'generateSocialPostsFlow',
    inputSchema: GeneratePostsInputSchema,
    outputSchema: GeneratePostsOutputSchema,
  },
  async (input) => {
    const { output } = await postPrompt(input);
    return output!;
  }
);

export async function generateSocialPosts(input: GeneratePostsInput): Promise<GeneratePostsOutput> {
  return generateSocialPostsFlow(input);
}
