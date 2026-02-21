'use server';
/**
 * @fileOverview Flow zur Bildgenerierung mit Prompt-Isolation und Stil-Rotation.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ImageInputSchema = z.object({
  concept: z.string().describe('Das abstrakte Konzept für das Bild.'),
});

const styles = [
  "Minimalist 3D isometric, soft lighting, pastel colors",
  "Professional photography, bokeh effect, warm sunlight",
  "Modern clean tech graphic, flat design, elegant",
  "Abstract Islamic art, geometric patterns, gold accents",
  "Cinematic wide shot, clean aesthetic, high resolution"
];

export const generateImageForPost = ai.defineFlow(
  {
    name: 'generateImageForPostFlow',
    inputSchema: ImageInputSchema,
    outputSchema: z.object({ imageUrl: z.string() }),
  },
  async (input) => {
    // Stil-Rotation: Zufälligen Stil wählen
    const randomStyle = styles[Math.floor(Math.random() * styles.length)];
    
    // Prompt-Isolation: Nur das abstrakte Konzept und der Stil werden gesendet
    const finalPrompt = `An elegant, high-quality image representing the concept of "${input.concept}". Style: ${randomStyle}. NO TEXT in image.`;

    try {
      const { media } = await ai.generate({
        model: 'googleai/imagen-3-fast',
        prompt: finalPrompt,
      });

      if (!media?.url) throw new Error("Bildgenerierung fehlgeschlagen.");

      return { imageUrl: media.url };
    } catch (error: any) {
      console.error("Imagen Error:", error);
      throw new Error("Die Bild-KI ist derzeit überlastet. Bitte versuche es in einer Minute erneut.");
    }
  }
);
