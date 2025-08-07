
'use server';

import { textToSpeech as textToSpeechFlow } from '@/ai/flows/text-to-speech';
import type { TextToSpeechInput, TextToSpeechOutput } from '@/ai/flows/text-to-speech-types';

export async function textToSpeech(text: TextToSpeechInput): Promise<TextToSpeechOutput> {
  return textToSpeechFlow(text);
}
