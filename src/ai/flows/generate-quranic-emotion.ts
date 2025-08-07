
'use server';
/**
 * @fileOverview A flow that generates a Quran verse based on a user's emotion.
 */

import { ai } from '@/ai/genkit';
import { 
    GenerateQuranicEmotionInputSchema, 
    GenerateQuranicEmotionOutputSchema, 
    type GenerateQuranicEmotionInput, 
    type GenerateQuranicEmotionOutput 
} from './generate-quranic-emotion-types';


const verseGenerationPrompt = ai.definePrompt({
    name: 'generateQuranicEmotionPrompt',
    input: { schema: GenerateQuranicEmotionInputSchema },
    output: { schema: GenerateQuranicEmotionOutputSchema },
    prompt: `You are a compassionate and knowledgeable Islamic scholar. A user is feeling {{{emotion}}} and is seeking comfort and guidance from the Quran.

    Your task is to provide a single, beautiful, and highly relevant Quranic verse that addresses this emotion.
    
    Instructions:
    1.  Choose a verse that is comforting, inspiring, or provides perspective on the user's feeling of "{{{emotion}}}".
    2.  Provide the original Arabic text of the verse.
    3.  Provide a clear translation of the verse in the same language as the user's input emotion.
    4.  Provide the Surah name and the verse reference (e.g., "Al-Baqarah, 2:286").
    5.  Ensure the response is only the structured data required. Do not add any extra conversational text.
    `,
});


const generateQuranicEmotionFlow = ai.defineFlow(
    {
        name: 'generateQuranicEmotionFlow',
        inputSchema: GenerateQuranicEmotionInputSchema,
        outputSchema: GenerateQuranicEmotionOutputSchema,
    },
    async (input) => {
        const { output } = await verseGenerationPrompt(input);
        return output!;
    }
);

export async function generateQuranicEmotion(input: GenerateQuranicEmotionInput): Promise<GenerateQuranicEmotionOutput> {
    return generateQuranicEmotionFlow(input);
}
