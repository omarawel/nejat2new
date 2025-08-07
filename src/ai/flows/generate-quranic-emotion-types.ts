/**
 * @fileOverview Types for the Quranic Emotion verse generation flow.
 */
import { z } from 'genkit';

export const GenerateQuranicEmotionInputSchema = z.object({
  emotion: z.string().describe('The user\'s current emotional state, e.g., "Happy", "Sad", "Grateful", "Anxious", "Hopeful".'),
});
export type GenerateQuranicEmotionInput = z.infer<typeof GenerateQuranicEmotionInputSchema>;

export const GenerateQuranicEmotionOutputSchema = z.object({
  arabic_verse: z.string().describe('The Arabic text of the recommended Quranic verse.'),
  translation: z.string().describe('The English or German translation of the verse.'),
  surah: z.string().describe('The name of the Surah the verse is from.'),
  reference: z.string().describe('The reference for the verse (e.g., "2:286").'),
});
export type GenerateQuranicEmotionOutput = z.infer<typeof GenerateQuranicEmotionOutputSchema>;
