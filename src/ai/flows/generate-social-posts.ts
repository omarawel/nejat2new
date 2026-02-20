'use server';
/**
 * @fileOverview Der Haupt-Flow zur Generierung von Social Media Beiträgen für Nejat Pro.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'genkit';
import { scanWebsiteContent } from '@/lib/actions';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

const PostInputSchema = z.object({
  channel: z.string(),
});

const PostSuggestionSchema = z.object({
  text: z.string().describe('Der Inhalt des Beitrags.'),
  imageConcept: z.string().describe('Ein abstrakter Begriff für die Bildgenerierung (z.B. "Gebetsperlen auf Holz", "Modernes Smartphone").'),
});

const PostOutputSchema = z.object({
  brandDossier: z.object({
    mission: z.string(),
    targetGroup: z.string(),
    industry: z.string(),
  }),
  suggestions: z.array(PostSuggestionSchema),
});

const postPrompt = ai.definePrompt({
  name: 'generateSocialPostsPrompt',
  input: { 
    schema: z.object({ 
      channel: z.string(), 
      context: z.string() 
    }) 
  },
  output: { schema: PostOutputSchema },
  prompt: `Du bist der Social Media Manager für Nejat Pro. 
  Hier ist der Inhalt der Website als Kontext:
  {{{context}}}

  Schritt 1: Erstelle ein kurzes Marken-Dossier (Mission, Zielgruppe, Branche).
  Schritt 2: Generiere 3 tägliche Beiträge für den Kanal {{{channel}}}.
  
  WICHTIG: Die Beiträge müssen inspirierend, professionell und spirituell sein.
  Gib für jeden Beitrag ein "imageConcept" an. Dieses darf KEINEN Text enthalten, sondern nur abstrakte Motive.
  
  Antworte ausschließlich in sauberem JSON.`,
});

async function getGoogleApiKey() {
    // Zuerst in den Umgebungsvariablen suchen
    if (process.env.GOOGLE_GENAI_API_KEY) {
        return process.env.GOOGLE_GENAI_API_KEY;
    }
    // Dann in der Firestore-Config suchen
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

export const generateSocialPosts = ai.defineFlow(
  {
    name: 'generateSocialPostsFlow',
    inputSchema: PostInputSchema,
    outputSchema: PostOutputSchema,
  },
  async (input) => {
    const context = await scanWebsiteContent("https://nejatpro.com");
    const apiKey = await getGoogleApiKey();
    
    // Wir nutzen das Modell mit dem dynamischen Key, falls verfügbar
    const model = apiKey ? googleAI({ apiKey }).model('gemini-2.0-flash') : 'googleai/gemini-2.0-flash';

    const { output } = await ai.generate({
        model,
        prompt: postPrompt({ 
            channel: input.channel, 
            context 
        })
    });

    if (!output) throw new Error("KI konnte keine Inhalte generieren. Bitte prüfe, ob dein Google AI API-Schlüssel gültig ist.");

    return output;
  }
);
