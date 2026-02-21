'use server';
/**
 * @fileOverview AI Marketing Suite Flow - Copywriting with Gemini.
 * Generates high-end marketing text and image prompts.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MarketingInputSchema = z.object({
  theme: z.string().describe('The focal theme of the campaign.'),
  language: z.enum(['en', 'de']).describe('Output language.'),
  style: z.string().describe('Visual and tonal style.'),
  context: z.string().optional().describe('Strategic context or brand story.'),
});

const MarketingOutputSchema = z.object({
  headline: z.string().describe('A powerful, Apple-style headline.'),
  body: z.string().describe('Emotional, visionary body copy.'),
  callToAction: z.string().describe('Clear, punchy action button text.'),
  imagePrompt: z.string().describe('A detailed high-end prompt for Imagen 4. Focus on lighting, materials, and mood. NO TEXT IN IMAGE.'),
  socialPosts: z.object({
    instagram: z.string().describe('A visual-first post with engaging hook and emojis.'),
    tiktok: z.string().describe('A high-energy script/caption with trending hook.'),
    facebook: z.string().describe('A community-focused, storytelling post.'),
    x: z.string().describe('A punchy, viral-style short post.'),
    linkedin: z.string().describe('A professional, thought-leadership style post.'),
  }).describe('Platform-specific posts tailored to each network.'),
});

export type MarketingOutput = z.infer<typeof MarketingOutputSchema>;

const marketingPrompt = ai.definePrompt({
  name: 'marketingSuitePrompt',
  input: { schema: MarketingInputSchema },
  output: { schema: MarketingOutputSchema },
  prompt: `You are a Lead Brand Copywriter for a world-class agency (like those serving Apple, Nike, or Tesla).
  
  Campaign Config:
  Theme: {{{theme}}}
  Language: {{{language}}}
  Style: {{{style}}}
  Strategic Context: {{{context}}}
  
  Task:
  1. Create a visionary headline. It must be short, punchy, and meaningful.
  2. Create body copy that tells a story. Focus on emotion and the "Why".
  3. Create a Call to Action that feels like an invitation to a better life.
  4. Create a "Prompt-Isolated" image prompt for Imagen 4. Describe a high-end visual scene related to the theme. Focus on cinematic lighting, macro details, and premium materials. 
  IMPORTANT: Do NOT include any instructions for text inside the image. The image must be purely visual.
  
  5. Generate tailored social media posts for:
     - Instagram: Focus on aesthetic and lifestyle.
     - TikTok: Fast-paced, high energy, focus on the "hook".
     - Facebook: Relatable, story-driven, for community.
     - X (Twitter): Sharp, witty, and highly shareable.
     - LinkedIn: Sophisticated, business-relevant, and strategic.
  
  The tone must be sophisticated and high-end. All social posts should be comprehensive and professional.
  
  Respond ONLY with the structured JSON output.`,
});

export async function generateMarketingContent(input: z.infer<typeof MarketingInputSchema>): Promise<MarketingOutput> {
  const { output } = await marketingPrompt(input);
  if (!output) throw new Error('Generation failed');
  return output;
}
