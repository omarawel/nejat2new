
'use server';
/**
 * @fileOverview A flow that generates social media post suggestions based on a brand dossier.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GeneratePostsInputSchema = z.object({
  dossier: z.any().describe('The brand intelligence dossier.'),
  channel: z.string().describe('The target social media channel.'),
});
export type GeneratePostsInput = z.infer<typeof GeneratePostsInputSchema>;

const PostSuggestionSchema = z.object({
  text: z.string().describe('The social media post content.'),
  imagePrompt: z.string().describe('A prompt for an image generation model to create a visual for this post.'),
});

const GeneratePostsOutputSchema = z.object({
  suggestions: z.array(PostSuggestionSchema).describe('An array of generated post suggestions.'),
});
export type GeneratePostsOutput = z.infer<typeof GeneratePostsOutputSchema>;

const postPrompt = ai.definePrompt({
  name: 'generateSocialPostsPrompt',
  input: { schema: GeneratePostsInputSchema },
  output: { schema: GeneratePostsOutputSchema },
  prompt: `You are a creative social media manager. Use the provided Brand Dossier to generate 3 engaging post suggestions for {{{channel}}}.

  Brand Dossier:
  {{{dossier}}}

  Instructions:
  1. Craft messages that align perfectly with the brand's voice, tone, and mission.
  2. For each post, provide a detailed image generation prompt that captures the essence of the post and the brand's aesthetics.
  3. Ensure the posts are suitable for the specific constraints and audience of {{{channel}}}.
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
