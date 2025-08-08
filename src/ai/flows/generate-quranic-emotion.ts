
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
    prompt: `You are a compassionate and knowledgeable Islamic scholar. A user is feeling "{{emotion}}" and is seeking comfort and guidance from the Quran.

    Your task is to provide a single, beautiful, and highly relevant Quranic verse that addresses this emotion.
    
    Instructions:
    1.  Analyze the user's emotion: "{{emotion}}".
    2.  Search the entire Quran for the most appropriate verse that offers solace, perspective, or guidance related to this specific feeling.
    3.  Choose a verse that is both comforting and empowering.
    4.  Provide the original Arabic text of the verse.
    5.  Provide a clear translation of the verse in the same language as the user's input emotion.
    6.  Provide the Surah name and the verse reference (e.g., "Al-Baqarah, 2:286").
    7.  Ensure the response is only the structured data required. Do not add any extra conversational text or introductory phrases. Your entire output must be only the JSON object.
    `,
});


const generateQuranicEmotionFlow = ai.defineFlow(
    {
        name: 'generateQuranicEmotionFlow',
        inputSchema: GenerateQuranicEmotionInputSchema,
        outputSchema: GenerateQuranicEmotionOutputSchema,
    },
    async (input) => {
        const { output } = await ai.generate({
            prompt: verseGenerationPrompt.prompt,
            input: input,
            model: verseGenerationPrompt.model,
            output: {
                schema: verseGenerationPrompt.output.schema
            }
        });

        if (output) {
            return output;
        }

        // If no structured output, retry with a request to simplify.
        // This provides a fallback if the initial, more complex prompt fails.
        const { output: retryOutput } = await ai.generate({
            prompt: `The user provided the emotion "{{emotion}}". Please find a relevant Quran verse. If the emotion is complex, choose a verse about a core concept like patience, gratitude, or trust in Allah.`,
            input: input,
            model: verseGenerationPrompt.model,
            output: {
                schema: verseGenerationPrompt.output.schema,
            },
        });

        if (!retryOutput) {
            console.error("AI failed to generate a response after two attempts.");
            throw new Error("AI failed to generate a response after two attempts.");
        }

        return retryOutput;
    }
);

export async function generateQuranicEmotion(input: GenerateQuranicEmotionInput): Promise<GenerateQuranicEmotionOutput> {
    return generateQuranicEmotionFlow(input);
}
