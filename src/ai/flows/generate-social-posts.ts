
'use server';
/**
 * @fileOverview Der Haupt-Flow zur Generierung von Social Media Beiträgen für Nejat Pro.
 */

import { getAiInstance } from '@/ai/genkit';
import { z } from 'genkit';
import { scanWebsiteContent } from '@/lib/actions';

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

export async function generateSocialPosts(input: { channel: string }) {
  const ai = await getAiInstance();
  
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

  const flow = ai.defineFlow(
    {
      name: 'generateSocialPostsFlow',
      inputSchema: PostInputSchema,
      outputSchema: PostOutputSchema,
    },
    async (input) => {
      const context = await scanWebsiteContent("https://nejatpro.com");
      try {
        const { output } = await postPrompt({ 
            channel: input.channel, 
            context 
        });

        if (!output) throw new Error("KI konnte keine Inhalte generieren. Bitte prüfe den API-Schlüssel.");

        return output;
      } catch (error: any) {
        if (error.message?.includes('429') || error.message?.includes('RESOURCE_EXHAUSTED')) {
          throw new Error("KI-Limit erreicht. Bitte warte eine Minute oder prüfe deinen API-Plan.");
        }
        throw error;
      }
    }
  );

  return flow(input);
}
