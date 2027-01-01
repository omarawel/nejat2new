/**
 * @fileOverview Types and schemas for the AI Quran verse finder flow.
 */
import { z } from 'genkit';

export const FindQuranVersesInputSchema = z.object({
  query: z
    .string()
    .min(2)
    .max(500)
    .describe('A topic, meaning, emotion, or keyword describing Quran verses to find.'),
  language: z
    .enum(['de', 'en'])
    .describe('Target response language: "de" for German or "en" for English.'),
});
export type FindQuranVersesInput = z.infer<typeof FindQuranVersesInputSchema>;

export const FoundQuranVerseSchema = z.object({
  surahNumber: z.number().int().min(1).max(114).describe('Surah number (1-114).'),
  ayahNumber: z.number().int().min(1).describe('Starting ayah number.'),
  reference: z.string().describe('Formatted reference such as "Al-Baqarah 2:153".'),
  arabic: z.string().describe('Authentic Arabic text of the verse.'),
  translation: z.string().describe('Accurate translation in the requested language.'),
  explanation: z.string().describe('Brief, respectful context explaining how this verse relates to the query.'),
});

export const FindQuranVersesOutputSchema = z.object({
  verses: z.array(FoundQuranVerseSchema).min(1).max(5),
});
export type FindQuranVersesOutput = z.infer<typeof FindQuranVersesOutputSchema>;
export type FoundQuranVerse = z.infer<typeof FoundQuranVerseSchema>;
