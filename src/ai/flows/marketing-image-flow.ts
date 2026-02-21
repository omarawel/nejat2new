
'use server';
/**
 * @fileOverview AI Marketing Suite - Image Generation with Imagen 4.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ImageInputSchema = z.string().describe('The prompt for image generation.');

export async function generateMarketingImage(prompt: string): Promise<string> {
  try {
    const { media } = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: prompt,
    });

    if (!media?.url) {
      throw new Error('Image generation returned no media');
    }

    return media.url;
  } catch (error) {
    console.error('Imagen 4 Error:', error);
    throw error;
  }
}
