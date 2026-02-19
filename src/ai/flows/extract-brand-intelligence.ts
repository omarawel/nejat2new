
'use server';
/**
 * @fileOverview A flow that extracts brand intelligence from a URL.
 *
 * - extractBrandIntelligence - Analyzes a website and returns a dossier.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ExtractBrandInputSchema = z.object({
  url: z.string().url().describe('The URL of the website to analyze.'),
});
export type ExtractBrandInput = z.infer<typeof ExtractBrandInputSchema>;

const BrandDossierSchema = z.object({
  industry: z.string().describe('The industry the brand operates in.'),
  mission: z.string().describe('The core mission statement of the brand.'),
  targetGroup: z.string().describe('Description of the primary target audience.'),
  aesthetics: z.object({
    primaryColor: z.string().describe('The dominant hex color code of the brand.'),
    keywords: z.array(z.string()).describe('Keywords describing the brand look and feel.'),
  }),
  voiceTone: z.string().describe('Description of the brands communication style (e.g., sophisticated, reliable).'),
  themes: z.array(z.string()).describe('List of central themes and topics the brand covers.'),
});
export type BrandDossier = z.infer<typeof BrandDossierSchema>;

const extractPrompt = ai.definePrompt({
  name: 'extractBrandIntelligencePrompt',
  input: { schema: ExtractBrandInputSchema },
  output: { schema: BrandDossierSchema },
  prompt: `You are a high-level marketing analyst. Analyze the following website URL: {{{url}}}

  Based on your knowledge of this brand or similar brands in its sector, extract a comprehensive brand intelligence dossier.
  If the URL is for Nejat Pro, focus on its mission as a digital Islamic companion.
  
  Instructions:
  1. Determine the industry accurately.
  2. Synthesize a clear mission statement.
  3. Identify the core target group.
  4. Suggest a brand primary color based on its logo/theme.
  5. List keywords for brand aesthetics.
  6. Define the voice and tone.
  7. List at least 10 central themes or tags.
  `,
});

const extractBrandIntelligenceFlow = ai.defineFlow(
  {
    name: 'extractBrandIntelligenceFlow',
    inputSchema: ExtractBrandInputSchema,
    outputSchema: BrandDossierSchema,
  },
  async (input) => {
    const { output } = await extractPrompt(input);
    return output!;
  }
);

export async function extractBrandIntelligence(input: ExtractBrandInput): Promise<BrandDossier> {
  return extractBrandIntelligenceFlow(input);
}
