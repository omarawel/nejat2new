'use server';
/**
 * @fileOverview Haupt-Flow zur Generierung von Social Media Inhalten gemäß der neuen Methode.
 * 
 * - Nutzt definierte Prompts für Markenanalyse und Beitragserstellung.
 * - Erzwingt strukturiertes JSON-Output via Zod.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { scanWebsiteContent } from '@/lib/actions';

const PostInputSchema = z.object({
  channel: z.string().describe('Der Social Media Kanal (z.B. Instagram, LinkedIn).'),
});

const PostOutputSchema = z.object({
  brandDossier: z.object({
    industry: z.string(),
    mission: z.string(),
    targetGroup: z.string(),
  }),
  suggestions: z.array(z.object({
    text: z.string().describe('Der eigentliche Text des Beitrags.'),
    imageConcept: z.string().describe('Ein einzelner, abstrakter Begriff für das Bild (z.B. "Spirituality", "Modernity").'),
  })),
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
  prompt: `Du bist ein erfahrener Social Media Manager. Analysiere den folgenden Website-Kontext und erstelle Inhalte für Nejat Pro.

  KONTEXT:
  {{{context}}}

  AUFGABE:
  1. Erstelle ein Markendossier (Branche, Mission, Zielgruppe).
  2. Generiere 3 inspirierende und einladende Beiträge für den Kanal "{{{channel}}}".
  3. Gib für jeden Beitrag ein "imageConcept" an. Das ist ein einzelnes, abstraktes Wort, das die Stimmung beschreibt.
  
  WICHTIG:
  - Der Ton ist professionell, spirituell und modern.
  - Das imageConcept darf KEINEN Text enthalten.`,
});

export const generateSocialPosts = ai.defineFlow(
  {
    name: 'generateSocialPostsFlow',
    inputSchema: PostInputSchema,
    outputSchema: PostOutputSchema,
  },
  async (input) => {
    const context = await scanWebsiteContent("https://nejatpro.com");
    const { output } = await postPrompt({ 
      channel: input.channel, 
      context 
    });

    if (!output) throw new Error("Die KI konnte keine Inhalte generieren.");
    return output;
  }
);
