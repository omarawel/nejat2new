/**
 * Free, Zero-AI-API Live Translation Engine for Jumu'ah Khutbah Transcriber
 *
 * Cascade order (maximizes reliability & speed across Android, Desktop & iOS):
 * 1. Chrome Built-in On-Device Translator API (100% local, offline, instant)
 * 2. Browser-direct Google Translate free GTX CORS endpoint (user's own IP, ~150ms)
 * 3. Browser-direct MyMemory free CORS API (user's own IP, fallback)
 * 4. Server-side /api/translate fallback proxy (for strict CORS/privacy shields)
 */

export interface SpeechLanguageOption {
  bcp47: string;
  iso: string;
  labelDe: string;
  labelEn: string;
  nativeLabel: string;
  rtl?: boolean;
}

export interface TargetLanguageOption {
  iso: string;
  labelDe: string;
  labelEn: string;
  nativeLabel: string;
  rtl?: boolean;
}

export interface KhutbahPreset {
  id: string;
  sourceBcp47: string;
  targetIso: string;
  labelDe: string;
  labelEn: string;
}

export const KHUTBAH_SOURCE_LANGUAGES: SpeechLanguageOption[] = [
  { bcp47: "ar-SA", iso: "ar", labelDe: "Arabisch (Hocharabisch / Golf)", labelEn: "Arabic (Standard / Gulf)", nativeLabel: "العربية", rtl: true },
  { bcp47: "ar-EG", iso: "ar", labelDe: "Arabisch (Ägypten)", labelEn: "Arabic (Egypt)", nativeLabel: "العربية (مصر)", rtl: true },
  { bcp47: "ar-JO", iso: "ar", labelDe: "Arabisch (Levante)", labelEn: "Arabic (Levant)", nativeLabel: "العربية (الشام)", rtl: true },
  { bcp47: "ar-MA", iso: "ar", labelDe: "Arabisch (Maghreb / Marokko)", labelEn: "Arabic (Morocco / Maghreb)", nativeLabel: "العربية (المغرب)", rtl: true },
  { bcp47: "tr-TR", iso: "tr", labelDe: "Türkisch", labelEn: "Turkish", nativeLabel: "Türkçe" },
  { bcp47: "de-DE", iso: "de", labelDe: "Deutsch", labelEn: "German", nativeLabel: "Deutsch" },
  { bcp47: "en-US", iso: "en", labelDe: "Englisch (US)", labelEn: "English (US)", nativeLabel: "English" },
  { bcp47: "en-GB", iso: "en", labelDe: "Englisch (UK)", labelEn: "English (UK)", nativeLabel: "English (UK)" },
  { bcp47: "fr-FR", iso: "fr", labelDe: "Französisch", labelEn: "French", nativeLabel: "Français" },
  { bcp47: "bs-BA", iso: "bs", labelDe: "Bosnisch", labelEn: "Bosnian", nativeLabel: "Bosanski" },
  { bcp47: "ur-PK", iso: "ur", labelDe: "Urdu", labelEn: "Urdu", nativeLabel: "اردو", rtl: true },
  { bcp47: "id-ID", iso: "id", labelDe: "Indonesisch", labelEn: "Indonesian", nativeLabel: "Bahasa Indonesia" },
  { bcp47: "am-ET", iso: "am", labelDe: "Amharisch", labelEn: "Amharic", nativeLabel: "አማርኛ" },
];

export const KHUTBAH_TARGET_LANGUAGES: TargetLanguageOption[] = [
  { iso: "de", labelDe: "Deutsch", labelEn: "German", nativeLabel: "Deutsch" },
  { iso: "en", labelDe: "Englisch", labelEn: "English", nativeLabel: "English" },
  { iso: "tr", labelDe: "Türkisch", labelEn: "Turkish", nativeLabel: "Türkçe" },
  { iso: "ar", labelDe: "Arabisch", labelEn: "Arabic", nativeLabel: "العربية", rtl: true },
  { iso: "fr", labelDe: "Französisch", labelEn: "French", nativeLabel: "Français" },
  { iso: "bs", labelDe: "Bosnisch", labelEn: "Bosnian", nativeLabel: "Bosanski" },
  { iso: "sq", labelDe: "Albanisch", labelEn: "Albanian", nativeLabel: "Shqip" },
  { iso: "ur", labelDe: "Urdu", labelEn: "Urdu", nativeLabel: "اردو", rtl: true },
  { iso: "id", labelDe: "Indonesisch", labelEn: "Indonesian", nativeLabel: "Bahasa Indonesia" },
  { iso: "am", labelDe: "Amharisch", labelEn: "Amharic", nativeLabel: "አማርኛ" },
  { iso: "so", labelDe: "Somali", labelEn: "Somali", nativeLabel: "Soomaali" },
  { iso: "nl", labelDe: "Niederländisch", labelEn: "Dutch", nativeLabel: "Nederlands" },
  { iso: "es", labelDe: "Spanisch", labelEn: "Spanish", nativeLabel: "Español" },
];

export const KHUTBAH_QUICK_PRESETS: KhutbahPreset[] = [
  { id: "ar-de", sourceBcp47: "ar-SA", targetIso: "de", labelDe: "Arabisch → Deutsch", labelEn: "Arabic → German" },
  { id: "ar-en", sourceBcp47: "ar-SA", targetIso: "en", labelDe: "Arabisch → Englisch", labelEn: "Arabic → English" },
  { id: "ar-tr", sourceBcp47: "ar-SA", targetIso: "tr", labelDe: "Arabisch → Türkisch", labelEn: "Arabic → Turkish" },
  { id: "tr-de", sourceBcp47: "tr-TR", targetIso: "de", labelDe: "Türkisch → Deutsch", labelEn: "Turkish → German" },
  { id: "tr-en", sourceBcp47: "tr-TR", targetIso: "en", labelDe: "Türkisch → Englisch", labelEn: "Turkish → English" },
];

export function isRtlLanguage(isoOrBcp47: string): boolean {
  const base = isoOrBcp47.toLowerCase().split("-")[0];
  return base === "ar" || base === "ur" || base === "fa" || base === "he";
}

export function extractIsoFromBcp47(bcp47: string): string {
  return bcp47.toLowerCase().split("-")[0] || "ar";
}

const ISO_TO_SPEECH_BCP47: Record<string, string> = {
  de: "de-DE",
  en: "en-US",
  tr: "tr-TR",
  ar: "ar-SA",
  fr: "fr-FR",
  bs: "bs-BA",
  sq: "sq-AL",
  ur: "ur-PK",
  id: "id-ID",
  am: "am-ET",
  so: "so-SO",
  nl: "nl-NL",
  es: "es-ES",
};

export function getSpeechLangForIso(iso: string): string {
  const base = extractIsoFromBcp47(iso);
  return ISO_TO_SPEECH_BCP47[base] || base;
}

export interface TranslationResult {
  translatedText: string;
  provider: "chrome-local" | "google-gtx" | "mymemory" | "server" | "identity";
}

interface ChromeTranslatorInstance {
  translate(input: string): Promise<string>;
}

interface ChromeTranslatorStatic {
  availability?(opts: { sourceLanguage: string; targetLanguage: string }): Promise<string>;
  create(opts: { sourceLanguage: string; targetLanguage: string }): Promise<ChromeTranslatorInstance>;
}

const chromeTranslatorCache = new Map<string, ChromeTranslatorInstance>();

async function tryChromeBuiltInTranslator(
  text: string,
  sourceIso: string,
  targetIso: string
): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const win = window as unknown as { Translator?: ChromeTranslatorStatic };
  if (!win.Translator || typeof win.Translator.create !== "function") {
    return null;
  }

  const cacheKey = `${sourceIso}:${targetIso}`;
  try {
    let instance = chromeTranslatorCache.get(cacheKey);
    if (!instance) {
      if (typeof win.Translator.availability === "function") {
        const status = await win.Translator.availability({
          sourceLanguage: sourceIso,
          targetLanguage: targetIso,
        });
        if (status === "unavailable") return null;
      }
      instance = await win.Translator.create({
        sourceLanguage: sourceIso,
        targetLanguage: targetIso,
      });
      chromeTranslatorCache.set(cacheKey, instance);
    }
    const out = await instance.translate(text);
    return out?.trim() || null;
  } catch {
    return null;
  }
}

async function tryBrowserGoogleGtx(
  text: string,
  sourceIso: string,
  targetIso: string
): Promise<string | null> {
  const qs = new URLSearchParams({
    client: "gtx",
    sl: sourceIso,
    tl: targetIso,
    dt: "t",
    q: text,
  });
  const res = await fetch(
    `https://translate.googleapis.com/translate_a/single?${qs.toString()}`,
    {
      method: "GET",
      signal: AbortSignal.timeout(5500),
    }
  );
  if (!res.ok) return null;
  const data = (await res.json()) as unknown;
  if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
  const translated = (data[0] as unknown[])
    .map((chunk) => (Array.isArray(chunk) && typeof chunk[0] === "string" ? chunk[0] : ""))
    .join("")
    .trim();
  return translated.length > 0 ? translated : null;
}

async function tryBrowserMyMemory(
  text: string,
  sourceIso: string,
  targetIso: string
): Promise<string | null> {
  const qs = new URLSearchParams({
    q: text,
    langpair: `${sourceIso}|${targetIso}`,
  });
  const res = await fetch(
    `https://api.mymemory.translated.net/get?${qs.toString()}`,
    {
      method: "GET",
      signal: AbortSignal.timeout(5500),
    }
  );
  if (!res.ok) return null;
  const data = (await res.json()) as {
    responseStatus?: number;
    responseData?: { translatedText?: string };
  };
  if (data.responseStatus !== 200) return null;
  const translated = data.responseData?.translatedText?.trim();
  if (!translated || translated.toUpperCase().includes("MYMEMORY WARNING")) {
    return null;
  }
  return translated;
}

async function tryServerFallback(
  text: string,
  sourceIso: string,
  targetIso: string
): Promise<string | null> {
  const res = await fetch("/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      sourceLang: sourceIso,
      targetLang: targetIso,
    }),
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { ok?: boolean; translatedText?: string };
  if (!data.ok || typeof data.translatedText !== "string") return null;
  return data.translatedText.trim() || null;
}

export function splitIntoTranslationChunks(text: string, maxLen = 450): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  if (trimmed.length <= maxLen) return [trimmed];

  const chunks: string[] = [];
  const sentences = trimmed.split(/(?<=[.!?؟۔\n])\s+/);
  let current = "";

  for (const sentence of sentences) {
    if (!sentence) continue;
    if ((current + " " + sentence).trim().length <= maxLen) {
      current = current ? `${current} ${sentence}` : sentence;
    } else {
      if (current) chunks.push(current);
      if (sentence.length <= maxLen) {
        current = sentence;
      } else {
        for (let i = 0; i < sentence.length; i += maxLen) {
          chunks.push(sentence.slice(i, i + maxLen));
        }
        current = "";
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function translateSingleChunk(
  chunk: string,
  sourceIso: string,
  targetIso: string
): Promise<TranslationResult> {
  if (sourceIso === targetIso) {
    return { translatedText: chunk, provider: "identity" };
  }

  const localResult = await tryChromeBuiltInTranslator(chunk, sourceIso, targetIso);
  if (localResult) {
    return { translatedText: localResult, provider: "chrome-local" };
  }

  try {
    const gtxResult = await tryBrowserGoogleGtx(chunk, sourceIso, targetIso);
    if (gtxResult) {
      return { translatedText: gtxResult, provider: "google-gtx" };
    }
  } catch {
    // Fall through to server proxy (Wikimedia MinT neural translator)
  }

  try {
    const serverResult = await tryServerFallback(chunk, sourceIso, targetIso);
    if (serverResult) {
      return { translatedText: serverResult, provider: "server" };
    }
  } catch {
    // Fall through to browser MyMemory
  }

  try {
    const mmResult = await tryBrowserMyMemory(chunk, sourceIso, targetIso);
    if (mmResult) {
      return { translatedText: mmResult, provider: "mymemory" };
    }
  } catch {
    // All free providers failed
  }

  throw new Error("TRANSLATION_UNAVAILABLE");
}

export async function translateKhutbahText(
  text: string,
  sourceIso: string,
  targetIso: string
): Promise<TranslationResult> {
  const clean = text.trim();
  if (!clean) {
    return { translatedText: "", provider: "identity" };
  }
  if (sourceIso === targetIso) {
    return { translatedText: clean, provider: "identity" };
  }

  const chunks = splitIntoTranslationChunks(clean, 450);
  const translatedParts: string[] = [];
  let lastProvider: TranslationResult["provider"] = "google-gtx";

  for (const chunk of chunks) {
    const res = await translateSingleChunk(chunk, sourceIso, targetIso);
    translatedParts.push(res.translatedText);
    lastProvider = res.provider;
  }

  return {
    translatedText: translatedParts.join(" ").trim(),
    provider: lastProvider,
  };
}
