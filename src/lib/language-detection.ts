export const SUPPORTED_LANGUAGES = ["de", "en"] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];
export type LanguagePreference = "system" | Language;

export const DEFAULT_FALLBACK_LANGUAGE: Language = "en";
export const LANGUAGE_STORAGE_KEY = "appLanguage";

export interface DeviceLanguageInfo {
  /** Resolved supported language ('de' | 'en') after checking device languages and fallback */
  language: Language;
  /** Raw primary device language tag reported by the browser (e.g. 'de-DE', 'am-ET') */
  rawDeviceLanguage: string;
  /** Whether one of the device's languages is supported by the app */
  isSupported: boolean;
  /** Whether a secondary preferred device language matched instead of the primary one */
  matchedSecondary: boolean;
}

export function isSupportedLanguage(value: unknown): value is Language {
  return typeof value === "string" && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

export function isValidLanguagePreference(value: unknown): value is LanguagePreference {
  return value === "system" || isSupportedLanguage(value);
}

export function normalizeLanguageTag(tag: string): string {
  return tag.trim().split(/[-_]/)[0].toLowerCase();
}

export function detectDeviceLanguage(
  navigatorLanguages?: readonly string[] | null,
  navigatorLanguage?: string | null,
  fallback: Language = DEFAULT_FALLBACK_LANGUAGE
): DeviceLanguageInfo {
  const candidates: string[] = [];

  if (Array.isArray(navigatorLanguages)) {
    for (const lang of navigatorLanguages) {
      if (typeof lang === "string" && lang.trim()) {
        candidates.push(lang.trim());
      }
    }
  }

  if (typeof navigatorLanguage === "string" && navigatorLanguage.trim()) {
    const trimmed = navigatorLanguage.trim();
    if (!candidates.includes(trimmed)) {
      candidates.push(trimmed);
    }
  }

  const rawDeviceLanguage = candidates[0] || fallback;

  for (let i = 0; i < candidates.length; i++) {
    const base = normalizeLanguageTag(candidates[i]);
    if (isSupportedLanguage(base)) {
      return {
        language: base,
        rawDeviceLanguage,
        isSupported: true,
        matchedSecondary: i > 0,
      };
    }
  }

  return {
    language: fallback,
    rawDeviceLanguage,
    isSupported: false,
    matchedSecondary: false,
  };
}

export function resolveActiveLanguage(
  savedPreference: string | null | undefined,
  deviceInfo: DeviceLanguageInfo
): Language {
  if (isSupportedLanguage(savedPreference)) {
    return savedPreference;
  }
  return deviceInfo.language;
}

export function readStoredLanguagePreference(storageKey: string = LANGUAGE_STORAGE_KEY): LanguagePreference {
  if (typeof window === "undefined") {
    return "system";
  }
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (isValidLanguagePreference(stored)) {
      return stored;
    }
  } catch {
    // Ignore storage errors in restricted browser contexts
  }
  return "system";
}

/**
 * Small static inline script for <head> so document.documentElement.lang is
 * synchronized before first paint (helps screen readers and prevents browser
 * auto-translate prompts from flashing on initial PWA launch).
 */
export const INITIAL_LANGUAGE_HEAD_SCRIPT = `(function(){try{var s=['de','en'],d='en',p=localStorage.getItem('${LANGUAGE_STORAGE_KEY}');if(p&&p!=='system'&&s.indexOf(p)!==-1){document.documentElement.lang=p;return;}var l=(navigator.languages&&navigator.languages.length?Array.prototype.slice.call(navigator.languages):[]);if(navigator.language&&l.indexOf(navigator.language)===-1){l.push(navigator.language);}for(var i=0;i<l.length;i++){var b=String(l[i]||'').trim().split(/[-_]/)[0].toLowerCase();if(s.indexOf(b)!==-1){document.documentElement.lang=b;return;}}document.documentElement.lang=d;}catch(e){}})();`;
