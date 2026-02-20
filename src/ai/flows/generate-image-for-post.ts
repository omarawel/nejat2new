
'use server';
/**
 * @fileOverview Ein dedizierter Flow zur Generierung von Social Media Bildern.
 */

import { getAiInstance } from '@/ai/genkit';
import { z } from 'genkit';

const ImageInputSchema = z.object({
  concept: z.string().describe('Ein abstrakter Begriff für das Bild (z.B. Technik, Spiritualität, Gemeinschaft).'),
});

const ImageOutputSchema = z.object({
  imageUrl: z.string().describe('Data URI des generierten Bildes.'),
});

const styles = [
  "3D-Isometrie, minimalistisch, weiches Licht",
  "Professionelle Fotografie, hohe Schärfentiefe, warmes Licht",
  "Moderne Tech-Grafik, flaches Design",
  "Elegante islamische Kunst, moderne Kalligrafie-Elemente",
  "Clean Modern, sanfte Pastelltöne, hochwertige Ästhetik"
];

export async function generateImageForPost(input: { concept: string }) {
  const ai = await getAiInstance();

  const imagePrompt = ai.definePrompt({
    name: 'generateImagePrompt',
    input: { schema: ImageInputSchema },
    output: { schema: z.object({ prompt: z.string() }) },
    prompt: `Du bist ein Art Director. Erstelle einen präzisen Bild-Prompt für ein KI-Bildgenerierungsmodell.
    Thema: {{{concept}}}
    Anweisung: Generiere NIEMALS Text im Bild. 
    Stil: Wähle zufällig einen aus dieser Liste: ${styles.join(", ")}.
    Der Prompt sollte künstlerisch und hochwertig sein.`,
  });

  const flow = ai.defineFlow(
    {
      name: 'generateImageForPost',
      inputSchema: ImageInputSchema,
      outputSchema: ImageOutputSchema,
    },
    async (input) => {
      try {
        const { output } = await imagePrompt(input);
        
        if (!output?.prompt) throw new Error("Konnte keinen Bild-Prompt generieren.");

        const { media } = await ai.generate({
          model: 'googleai/imagen-3-fast',
          prompt: output.prompt,
        });

        if (!media?.url) throw new Error("Bildgenerierung fehlgeschlagen.");

        return { imageUrl: media.url };
      } catch (error: any) {
        if (error.message?.includes('429') || error.message?.includes('RESOURCE_EXHAUSTED')) {
          throw new Error("KI-Limit für Bilder erreicht. Bitte kurz warten.");
        }
        throw error;
      }
    }
  );

  return flow(input);
}
