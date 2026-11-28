import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { enableFirebaseTelemetry } from '@genkit-ai/firebase';

/**
 * Aktiviert die Firebase-Telemetrie für Genkit.
 */
try {
  enableFirebaseTelemetry();
} catch (error) {
  console.warn('Firebase telemetry disabled:', error);
}

/**
 * Zentrale Genkit-Instanz.
 * Wir nutzen gemini-1.5-flash für Stabilität und hohe Kontingente.
 */
export const ai = genkit({
  plugins: [
    googleAI({ 
      apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY
    })
  ],
  model: 'googleai/gemini-1.5-flash',
});
