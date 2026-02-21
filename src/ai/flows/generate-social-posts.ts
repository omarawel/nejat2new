'use server';
/**
 * @fileOverview Haupt-Flow zur Generierung von Social Media Inhalten.
 * Schritt 1: Website scannen.
 * Schritt 2: Marken-Dossier erstellen.
 * Schritt 3: Beiträge generieren.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { scanWebsiteContent } from '@/lib/actions';

const PostInputSchema = z.object({
  channel: z.string(),
});

const PostSuggestionSchema = z.object({
  text: z.string().describe('Inhalt des Beitrags.'),
  imageConcept: z.string().describe('Abstrakter Begriff für das Bild (z.B. "Gebetsperlen", "Modernes Design").'),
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
  Hier ist der aktuelle Inhalt der Website als Kontext:
  {{{context}}}

  DEINE AUFGABE:
  1. Erstelle ein kurzes Marken-Dossier basierend auf dem Kontext.
  2. Generiere 3 inspirierende Beiträge für den Kanal {{{channel}}}.
  
  WICHTIG:
  - Der Ton muss professionell, spirituell und einladend sein.
  - Gib für jeden Beitrag ein "imageConcept" an. Dies muss ein einzelner, abstrakter Begriff sein.
  - Das imageConcept darf KEINEN Text enthalten.`,
});

export async function generateSocialPosts(input: { channel: string }) {
  return ai.run('generateSocialPostsFlow', async () => {
    // Schritt 1: Website scannen
    const context = await scanWebsiteContent("https://nejatpro.com");
    
    try {
      // Schritt 2 & 3: Analyse und Generierung
      const { output } = await postPrompt({ 
        channel: input.channel, 
        context 
      });

      if (!output) throw new Error("Die KI konnte keine Inhalte generieren.");

      return output;
    } catch (error: any) {
      console.error("Genkit Flow Error:", error);
      throw error;
    }
  });
}
