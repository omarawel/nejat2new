'use server';
/**
 * @fileOverview Ein dedizierter Flow zur Generierung von Social Media Bildern.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'genkit';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

const ImageInputSchema = z.object({
  concept: z.string().describe('Ein abstrakter Begriff für das Bild (z.B. Technik, Spiritualität, Gemeinschaft).'),
});

const ImageOutputSchema = z.object({
  imageUrl: z.string().describe('Data URI des generierten Bildes.'),
});

const styles = [
  "3D-Isometrie, minimalistisch, weiches Licht",
  "Professionelle Fotografie, hohe Schärfentiefe, warmes Licht",
  "Moderne Tech-Grafik, flaches Design, Markenfarben",
  "Elegante islamische Kunst, moderne Kalligrafie-Elemente",
  "Clean Modern, sanfte Pastelltöne, hochwertige Ästhetik"
];

const imagePrompt = ai.definePrompt({
  name: 'generateImagePrompt',
  input: { schema: ImageInputSchema },
  output: { schema: z.object({ prompt: z.string() }) },
  prompt: `Du bist ein Art Director. Erstelle einen präzisen Bild-Prompt für Imagen.
  Thema: {{{concept}}}
  Anweisung: Generiere NIEMALS Text im Bild. 
  Stil: Wähle zufällig einen aus dieser Liste: ${styles.join(", ")}.
  Der Prompt sollte künstlerisch und hochwertig sein.`,
});

async function getGoogleApiKey() {
    if (process.env.GOOGLE_GENAI_API_KEY) {
        return process.env.GOOGLE_GENAI_API_KEY;
    }
    try {
        const docRef = doc(db, 'config', 'apiKeys');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            const key = docSnap.data().googleAiApiKey;
            return key ? String(key).trim() : null;
        }
        return null;
    } catch (e) {
        return null;
    }
}

export const generateImageForPost = ai.defineFlow(
  {
    name: 'generateImageForPost',
    inputSchema: ImageInputSchema,
    outputSchema: ImageOutputSchema,
  },
  async (input) => {
    const apiKey = await getGoogleApiKey();
    const textModel = apiKey ? googleAI({ apiKey }).model('gemini-2.0-flash') : 'googleai/gemini-2.0-flash';
    
    // 1. Erstelle den Bild-Prompt
    const { output } = await ai.generate({
        model: textModel,
        prompt: imagePrompt(input)
    });
    
    if (!output?.prompt) throw new Error("Konnte keinen Bild-Prompt generieren.");

    // 2. Generiere das Bild
    const imageModel = apiKey ? googleAI({ apiKey }).model('googleai/imagen-3-fast') : 'googleai/imagen-3-fast';

    const { media } = await ai.generate({
      model: imageModel,
      prompt: output.prompt,
    });

    if (!media?.url) throw new Error("Bildgenerierung fehlgeschlagen. Prüfe deinen API-Schlüssel.");

    return { imageUrl: media.url };
  }
);
