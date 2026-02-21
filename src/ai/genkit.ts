import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { enableFirebaseTelemetry } from '@genkit-ai/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

/**
 * Aktiviert die Firebase-Telemetrie für Genkit.
 * Dies ermöglicht das Tracing und Monitoring in der Firebase-Konsole.
 */
enableFirebaseTelemetry();

/**
 * Helper to get the API key from environment or Firestore config.
 */
export async function getGoogleAiKey() {
  // 1. Try environment variable
  if (process.env.GOOGLE_GENAI_API_KEY) {
    return process.env.GOOGLE_GENAI_API_KEY;
  }

  // 2. Try Firestore config (Admin System Settings)
  try {
    const docRef = doc(db, 'config', 'apiKeys');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data().googleAiApiKey;
    }
  } catch (e) {
    console.error("Error fetching API key from Firestore:", e);
  }

  return null;
}

// Default instance using environment variable
// Using gemini-1.5-flash for higher stability and better quotas
export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-1.5-flash',
});

/**
 * Returns a configured Genkit instance with a specific API key.
 */
export async function getAiInstance() {
  const apiKey = await getGoogleAiKey();
  if (!apiKey) {
    throw new Error("No valid Google AI API key found. Please check System Settings.");
  }
  return genkit({
    plugins: [googleAI({ apiKey })],
    model: 'googleai/gemini-1.5-flash',
  });
}
