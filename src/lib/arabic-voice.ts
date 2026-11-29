"use client";

export interface ArabicVoiceOptions {
  fallbackText?: string;
  lang?: "ar" | "de" | "en";
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

const blobUrlCache = new Map<string, string>();
let activeAudio: HTMLAudioElement | null = null;
let activeRequestId = 0;

export function stopArabicVoice() {
  activeRequestId += 1;

  if (activeAudio) {
    try {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore audio pause errors
    }
    activeAudio = null;
  }

  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speechSynthesis cancel errors
    }
  }
}

function speakWithBrowserFallback(
  text: string,
  options: ArabicVoiceOptions,
  requestId: number
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const voices = synth.getVoices();
    const targetLang = options.lang || "ar";
    const matchingVoice = voices.find((v) =>
      v.lang.toLowerCase().startsWith(targetLang)
    );

    const spokenText =
      matchingVoice || targetLang !== "ar"
        ? text
        : options.fallbackText || text;

    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = matchingVoice
      ? matchingVoice.lang
      : targetLang === "ar" && !options.fallbackText
      ? "ar-SA"
      : targetLang === "de"
      ? "de-DE"
      : "en-US";
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }
    utterance.rate = options.rate ?? 0.9;

    utterance.onstart = () => {
      if (requestId === activeRequestId) {
        options.onStart?.();
      }
    };
    utterance.onend = () => {
      if (requestId === activeRequestId) {
        options.onEnd?.();
      }
    };
    utterance.onerror = () => {
      if (requestId === activeRequestId) {
        options.onError?.();
        options.onEnd?.();
      }
    };

    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

/**
 * Plays authentic Arabic voice audio without AI or user login.
 * Primary: cached server-side non-AI MP3 stream (/api/arabic-voice).
 * Fallback: native browser SpeechSynthesis if offline or network blocked.
 */
export async function playArabicVoice(
  text: string,
  options: ArabicVoiceOptions = {}
): Promise<void> {
  const cleaned = text.trim();
  if (!cleaned || typeof window === "undefined") {
    options.onEnd?.();
    return;
  }

  stopArabicVoice();
  const requestId = activeRequestId;
  const lang = options.lang || "ar";
  const cacheKey = `${lang}:${cleaned}`;

  try {
    let objectUrl = blobUrlCache.get(cacheKey);
    if (!objectUrl) {
      const res = await fetch(
        `/api/arabic-voice?text=${encodeURIComponent(cleaned)}&lang=${encodeURIComponent(lang)}`
      );
      if (!res.ok) {
        throw new Error(`Voice HTTP ${res.status}`);
      }
      const blob = await res.blob();
      if (!blob || blob.size === 0) {
        throw new Error("Empty audio blob");
      }
      objectUrl = URL.createObjectURL(blob);
      blobUrlCache.set(cacheKey, objectUrl);
    }

    if (requestId !== activeRequestId) return;

    const audio = new Audio(objectUrl);
    audio.playbackRate = options.rate ?? 0.95;
    activeAudio = audio;

    audio.onended = () => {
      if (requestId === activeRequestId) {
        activeAudio = null;
        options.onEnd?.();
      }
    };

    audio.onerror = () => {
      if (requestId === activeRequestId) {
        activeAudio = null;
        const started = speakWithBrowserFallback(cleaned, options, requestId);
        if (!started) {
          options.onError?.();
          options.onEnd?.();
        }
      }
    };

    options.onStart?.();
    await audio.play();
  } catch {
    if (requestId !== activeRequestId) return;
    activeAudio = null;
    const started = speakWithBrowserFallback(cleaned, options, requestId);
    if (!started) {
      options.onError?.();
      options.onEnd?.();
    }
  }
}
