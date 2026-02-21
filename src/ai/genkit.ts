import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { enableFirebaseTelemetry } from '@genkit-ai/firebase';

/**
 * Aktiviert die Firebase-Telemetrie für Genkit.
 */
enableFirebaseTelemetry();

/**
 * Zentrale Genkit-Instanz mit deinem API-Schlüssel.
 * Wir nutzen gemini-1.5-flash für maximale Stabilität und Geschwindigkeit.
 */
export const ai = genkit({
  plugins: [
    googleAI({ 
      apiKey: process.env.GOOGLE_GENAI_API_KEY || "AIzaSyDigZYNMXoGNh0zXrt5hZJE3r8a7gDtJf0" 
    })
  ],
  model: 'googleai/gemini-1.5-flash',
});
