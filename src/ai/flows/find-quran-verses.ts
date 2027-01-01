'use server';
/**
 * @fileOverview Genkit flow that finds relevant Quranic verses for a described meaning or topic.
 */
import { ai } from '@/ai/genkit';
import {
  FindQuranVersesInputSchema,
  FindQuranVersesOutputSchema,
  type FindQuranVersesInput,
  type FindQuranVersesOutput,
} from '@/ai/flows/find-quran-verses-types';

const findQuranVersesPrompt = ai.definePrompt({
  name: 'findQuranVersesPrompt',
  input: { schema: FindQuranVersesInputSchema },
  output: { schema: FindQuranVersesOutputSchema },
  prompt: `You are a careful, scholarly Islamic researcher specializing in the Holy Quran.
A user is searching for Quranic verses matching this description or keyword:
"{{{query}}}"

Respond in language: {{{language}}} ("de" = German, "en" = English).

Instructions:
1. Return between 2 and 4 authentic, well-known Quranic verses that directly answer the user's description.
2. Double-check every Surah number (1-114), Ayah number, and Arabic text so there are NO fabricated verses or wrong verse numbers.
3. Provide the authentic Arabic text, an accurate translation in {{{language}}}, and a short 1-2 sentence explanation in {{{language}}} connecting the verse to the user's query.`,
});

const findQuranVersesFlow = ai.defineFlow(
  {
    name: 'findQuranVersesFlow',
    inputSchema: FindQuranVersesInputSchema,
    outputSchema: FindQuranVersesOutputSchema,
  },
  async (input) => {
    const { output } = await findQuranVersesPrompt(input);
    return output!;
  }
);

export async function findQuranVerses(
  input: FindQuranVersesInput
): Promise<FindQuranVersesOutput> {
  return findQuranVersesFlow(input);
}
