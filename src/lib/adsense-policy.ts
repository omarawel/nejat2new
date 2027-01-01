export const ADSENSE_CLIENT_ID =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() || "ca-pub-5395834416812530";

export const ADSENSE_SCRIPT_ID = "nejat-adsense-script";

export const ADSENSE_SCRIPT_SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`;

/**
 * Legacy / deprecated AdSense slots that MUST NEVER be used anywhere on Nejat Pro.
 * (Nejat Quran & Nejat Hadith must remain archived/unused.)
 */
export const BANNED_ADSENSE_SLOT_IDS = [
  "8081579963", // Nejat Quran — DO NOT USE
  "5455416627", // Nejat Hadith — DO NOT USE
] as const;

export const BANNED_ADSENSE_SLOTS_INFO = [
  {
    name: "Nejat Quran",
    slotId: "8081579963",
    reasonDe: "NICHT VERWENDEN (Koran-Seiten bleiben 100 % werbefrei)",
    reasonEn: "DO NOT USE (Quran pages remain 100% ad-free)",
  },
  {
    name: "Nejat Hadith",
    slotId: "5455416627",
    reasonDe: "NICHT VERWENDEN (Hadith-Seiten bleiben 100 % werbefrei)",
    reasonEn: "DO NOT USE (Hadith pages remain 100% ad-free)",
  },
] as const;

export type AdSlotKey =
  | "home"
  | "blogList"
  | "blogInArticle"
  | "blogEnd"
  | "content"
  | "prayer"
  | "qibla"
  | "zakat"
  | "khutbah"
  | "quotes"
  | "community"
  | "tools";

export type AdSlotFieldName =
  | "adsenseHomeSlotId"
  | "adsenseBlogListSlotId"
  | "adsenseBlogInArticleSlotId"
  | "adsenseBlogEndSlotId"
  | "adsenseContentSlotId"
  | "adsensePrayerSlotId"
  | "adsenseQiblaSlotId"
  | "adsenseZakatSlotId"
  | "adsenseKhutbahSlotId"
  | "adsenseQuotesSlotId"
  | "adsenseCommunitySlotId"
  | "adsenseToolsSlotId";

export interface AdSlotDefinition {
  key: AdSlotKey;
  field: AdSlotFieldName;
  name: string;
  defaultSlotId: string;
  usageDe: string;
  usageEn: string;
  format: "display" | "in-article";
}

/**
 * The 12 active responsive AdSense area slots created for Nejat Pro (Stand: 01.01.2027).
 */
export const ADSENSE_SLOT_DEFINITIONS: readonly AdSlotDefinition[] = [
  {
    key: "home",
    field: "adsenseHomeSlotId",
    name: "Nejat Home",
    defaultSlotId: "6030131696",
    usageDe: "Startseite (max. 1 manuelle Einheit, nie im Hero)",
    usageEn: "Homepage (max 1 manual unit, never inside Hero)",
    format: "display",
  },
  {
    key: "blogList",
    field: "adsenseBlogListSlotId",
    name: "Nejat Blog List",
    defaultSlotId: "3974125638",
    usageDe: "Blog-Liste & News-Liste (zwischen Karten, nie über der 1. Karte)",
    usageEn: "Blog list & News list (between cards, never above first card)",
    format: "display",
  },
  {
    key: "blogInArticle",
    field: "adsenseBlogInArticleSlotId",
    name: "Nejat Blog InArticle",
    defaultSlotId: "5016432928",
    usageDe: "Blog-/News-Artikel (fluid In-Article nach Einleitung)",
    usageEn: "Blog/News articles (fluid In-Article after intro)",
    format: "in-article",
  },
  {
    key: "blogEnd",
    field: "adsenseBlogEndSlotId",
    name: "Nejat Blog End",
    defaultSlotId: "7534785058",
    usageDe: "Blog-/News-Artikelende (vor Footer/Links)",
    usageEn: "Blog/News article end (before footer/links)",
    format: "display",
  },
  {
    key: "content",
    field: "adsenseContentSlotId",
    name: "Nejat Content",
    defaultSlotId: "6932149821",
    usageDe: "Allgemeine Content-/Artikel-Seiten (auch Fallback)",
    usageEn: "General content/article pages (also fallback)",
    format: "display",
  },
  {
    key: "prayer",
    field: "adsensePrayerSlotId",
    name: "Nejat Prayer",
    defaultSlotId: "3967697253",
    usageDe: "Gebet, Gebetszeiten, Wudu, Ghusl, Freitagsgebet, Azan",
    usageEn: "Prayer, Prayer Times, Wudu, Ghusl, Jummah, Adhan",
    format: "display",
  },
  {
    key: "qibla",
    field: "adsenseQiblaSlotId",
    name: "Nejat Qibla",
    defaultSlotId: "3156556340",
    usageDe: "Qibla-Kompass",
    usageEn: "Qibla Compass",
    format: "display",
  },
  {
    key: "zakat",
    field: "adsenseZakatSlotId",
    name: "Nejat Zakat",
    defaultSlotId: "2087017259",
    usageDe: "Zakat-Rechner & islamische Finanzen",
    usageEn: "Zakat Calculator & Islamic Finances",
    format: "display",
  },
  {
    key: "khutbah",
    field: "adsenseKhutbahSlotId",
    name: "Nejat Khutbah",
    defaultSlotId: "9530393009",
    usageDe: "Khutbah der Woche",
    usageEn: "Khutbah of the Week",
    format: "display",
  },
  {
    key: "quotes",
    field: "adsenseQuotesSlotId",
    name: "Nejat Quotes",
    defaultSlotId: "5614510363",
    usageDe: "Islamische Zitate, Dua, Dhikr & Bittgebete",
    usageEn: "Islamic Quotes, Dua, Dhikr & Supplications",
    format: "display",
  },
  {
    key: "community",
    field: "adsenseCommunitySlotId",
    name: "Nejat Community",
    defaultSlotId: "7997819485",
    usageDe: "Community & Events, Ambassador, Favoriten, Hatim, Konvertiten-Ecke",
    usageEn: "Community & Events, Ambassador, Favorites, Hatim, Reverts Corner",
    format: "display",
  },
  {
    key: "tools",
    field: "adsenseToolsSlotId",
    name: "Nejat Tools",
    defaultSlotId: "7147772242",
    usageDe: "Tools, Checker, Quiz, Radio, Tasbih, KI-Gelehrter, Arabisch",
    usageEn: "Tools, Checker, Quiz, Radio, Tasbih, AI Scholar, Arabic",
    format: "display",
  },
] as const;

export const DEFAULT_ADSENSE_SLOTS: Record<AdSlotKey, string> = {
  home: "6030131696",
  blogList: "3974125638",
  blogInArticle: "5016432928",
  blogEnd: "7534785058",
  content: "6932149821",
  prayer: "3967697253",
  qibla: "3156556340",
  zakat: "2087017259",
  khutbah: "9530393009",
  quotes: "5614510363",
  community: "7997819485",
  tools: "7147772242",
};

/**
 * Mandatory route prefixes where ALL Google AdSense ads and internal AdBanner units
 * are strictly forbidden (checked by prefix match; denylist always wins).
 */
export const EXCLUDED_ADSENSE_PREFIXES = [
  // Quran / Mushaf / Verse pages (100% ad-free)
  "/quran",
  "/mushaf",
  "/verse-of-the-day",
  "/verse-finder",
  "/vers-finder",
  // Hisnul Muslim (100% ad-free)
  "/hisnul-muslim",
  // Hadith pages (100% ad-free)
  "/hadith",
  "/hadith-of-the-day",
  // Auth / Password
  "/login",
  "/signup",
  "/register",
  "/forgot-password",
  // Private Diary
  "/diary",
  "/tagebuch",
  // Donations / Checkout / Payment
  "/donations",
  "/spenden",
  "/donate",
  "/checkout",
  "/subscribe",
  "/et-pricing",
  // Admin / Private Profile / Dashboard
  "/admin",
  "/profile",
  "/dashboard",
  // Legal / Offline / API
  "/imprint",
  "/privacy",
  "/terms",
  "/offline",
  "/api",
] as const;

export const DEFAULT_ADS_NO_AD_ROUTES: string[] = [
  "/quran",
  "/mushaf",
  "/verse-of-the-day",
  "/verse-finder",
  "/vers-finder",
  "/hisnul-muslim",
  "/hadith",
  "/hadith-of-the-day",
  "/login",
  "/signup",
  "/register",
  "/forgot-password",
  "/diary",
  "/tagebuch",
  "/donations",
  "/spenden",
  "/donate",
  "/checkout",
  "/subscribe",
  "/et-pricing",
  "/admin",
  "/profile",
  "/dashboard",
  "/imprint",
  "/privacy",
  "/terms",
  "/offline",
  "/api",
];

export interface FeatureAdMappingEntry {
  number?: number;
  name: string;
  route: string;
  adsAllowed: boolean;
  slotKey: AdSlotKey | null;
  conditional?: boolean;
  noteDe?: string;
  noteEn?: string;
}

/**
 * Complete mapping of all 67 Nejat Pro features according to Omar's AdSense specification (01.01.2027).
 */
export const FEATURE_ADSENSE_MAPPINGS: readonly FeatureAdMappingEntry[] = [
  { number: 1, name: "Asma-Ul Husna", route: "/asma-ul-husna", adsAllowed: true, slotKey: "content" },
  { number: 2, name: "Das Jenseits", route: "/hereafter", adsAllowed: true, slotKey: "content" },
  { number: 3, name: "Die Strahlen Des Islam", route: "/rays-of-islam", adsAllowed: true, slotKey: "content" },
  { number: 4, name: "25 Propheten", route: "/prophets", adsAllowed: true, slotKey: "content" },
  { number: 5, name: "Adhkar-Tracker", route: "/dhikr-tracker", adsAllowed: true, slotKey: "tools" },
  { number: 6, name: "Ambassador", route: "/ambassador", adsAllowed: true, slotKey: "community" },
  { number: 7, name: "Arabische Grundlagen", route: "/arabic-basics", adsAllowed: true, slotKey: "tools" },
  { number: 8, name: "Arabische Zahlen", route: "/arabic-numbers", adsAllowed: true, slotKey: "tools" },
  { number: 9, name: "Arten des Gebets", route: "/types-of-salah", adsAllowed: true, slotKey: "prayer" },
  { number: 10, name: "Auswendiglernen", route: "/memorization", adsAllowed: true, slotKey: "tools", conditional: true, noteDe: "Nur ohne sichtbaren Korantext", noteEn: "Only when no Quran text is shown" },
  { number: 11, name: "Azan", route: "/azan", adsAllowed: true, slotKey: "prayer" },
  { number: 12, name: "Bedeutung des Islam", route: "/islam-meaning", adsAllowed: true, slotKey: "content" },
  { number: 13, name: "Community & Events", route: "/community", adsAllowed: true, slotKey: "community" },
  { number: 14, name: "Deine Favoriten", route: "/favorites", adsAllowed: true, slotKey: "community" },
  { number: 15, name: "Dhikr & Bittgebete", route: "/dhikr", adsAllowed: true, slotKey: "quotes" },
  { number: 16, name: "Dua", route: "/dua", adsAllowed: true, slotKey: "quotes" },
  { number: 17, name: "Dua-Generator", route: "/dua-generator", adsAllowed: true, slotKey: "tools" },
  { number: 18, name: "Dynastien", route: "/islamic-dynasties", adsAllowed: true, slotKey: "content" },
  { number: 19, name: "Ehe (Nikah)", route: "/nikah", adsAllowed: true, slotKey: "content" },
  { number: 20, name: "Erinnerungen", route: "/reminders", adsAllowed: true, slotKey: "tools" },
  { number: 21, name: "Essensregeln", route: "/food-rules", adsAllowed: true, slotKey: "content" },
  { number: 22, name: "Finanzen", route: "/finances", adsAllowed: true, slotKey: "zakat" },
  { number: 23, name: "Freitagsgebet", route: "/jummah", adsAllowed: true, slotKey: "prayer" },
  { number: 24, name: "Gebet", route: "/namaz", adsAllowed: true, slotKey: "prayer" },
  { number: 25, name: "Gebet pünktlich", route: "/prayer-on-time", adsAllowed: true, slotKey: "prayer" },
  { number: 26, name: "Gebetswaschung (Wudu)", route: "/wudu", adsAllowed: true, slotKey: "prayer" },
  { number: 27, name: "Gebetszeiten", route: "/prayer-times", adsAllowed: true, slotKey: "prayer" },
  { number: 28, name: "Ghusl", route: "/ghusul", adsAllowed: true, slotKey: "prayer" },
  { number: 29, name: "Grußkarte", route: "/greeting-card", adsAllowed: true, slotKey: "tools" },
  { number: 30, name: "Gute Manieren (Akhlaq)", route: "/akhlaq", adsAllowed: true, slotKey: "content" },
  { number: 31, name: "Haddsch & Umrah", route: "/hajj-umrah", adsAllowed: true, slotKey: "content" },
  { number: 32, name: "Hadith", route: "/hadith", adsAllowed: false, slotKey: null, noteDe: "Immer werbefrei", noteEn: "Always ad-free" },
  { number: 33, name: "Hadith des Tages", route: "/hadith-of-the-day", adsAllowed: false, slotKey: null, noteDe: "Immer werbefrei", noteEn: "Always ad-free" },
  { number: 34, name: "Halal/Haram KI-Checker", route: "/halal-haram-checker", adsAllowed: true, slotKey: "tools" },
  { number: 35, name: "Hatim", route: "/hatim", adsAllowed: true, slotKey: "community", conditional: true, noteDe: "Nur Übersicht/Tool-Ansicht", noteEn: "Overview/tool view only" },
  { number: 36, name: "Heilige Stätten", route: "/holy-places", adsAllowed: true, slotKey: "content" },
  { number: 37, name: "Heiliger Koran", route: "/quran", adsAllowed: false, slotKey: null, noteDe: "Immer werbefrei", noteEn: "Always ad-free" },
  { number: 38, name: "Hisnul Muslim", route: "/hisnul-muslim", adsAllowed: false, slotKey: null, noteDe: "Immer werbefrei", noteEn: "Always ad-free" },
  { number: 39, name: "Islamische Erziehung", route: "/islamic-education", adsAllowed: true, slotKey: "content" },
  { number: 40, name: "Islamische Geschichten", route: "/islamic-stories", adsAllowed: true, slotKey: "content" },
  { number: 41, name: "Islamische Mode", route: "/islamic-fashion", adsAllowed: true, slotKey: "content" },
  { number: 42, name: "Islamische Monate", route: "/islamic-months", adsAllowed: true, slotKey: "content" },
  { number: 43, name: "Islamische Namen", route: "/islamic-names", adsAllowed: true, slotKey: "tools" },
  { number: 44, name: "Islamische Zitate", route: "/islamic-quotes", adsAllowed: true, slotKey: "quotes" },
  { number: 45, name: "Janazah", route: "/janazah", adsAllowed: true, slotKey: "content", noteDe: "Dezent, nur am Seitenende", noteEn: "Discreet, footer only" },
  { number: 46, name: "Khutbah der Woche", route: "/khutbah-of-the-week", adsAllowed: true, slotKey: "khutbah" },
  { number: 47, name: "KI-Gelehrter", route: "/insights", adsAllowed: true, slotKey: "tools" },
  { number: 48, name: "Konvertiten-Ecke", route: "/reverts-corner", adsAllowed: true, slotKey: "community" },
  { number: 49, name: "Koranvers des Tages", route: "/verse-of-the-day", adsAllowed: false, slotKey: null, noteDe: "Immer werbefrei", noteEn: "Always ad-free" },
  { number: 50, name: "Mushaf (30 Juz)", route: "/quran/mushaf", adsAllowed: false, slotKey: null, noteDe: "Immer werbefrei", noteEn: "Always ad-free" },
  { number: 51, name: "Post über den Propheten", route: "/prophet-post-of-the-day", adsAllowed: true, slotKey: "content" },
  { number: 52, name: "Prophetische Medizin", route: "/prophetic-medicine", adsAllowed: true, slotKey: "content" },
  { number: 53, name: "Quiz", route: "/quiz", adsAllowed: true, slotKey: "tools" },
  { number: 54, name: "Quranische Emotion", route: "/quranic-emotion", adsAllowed: true, slotKey: "content", conditional: true, noteDe: "Nur ohne sichtbaren Vers", noteEn: "Only when no verse is shown" },
  { number: 55, name: "Radio", route: "/radio", adsAllowed: true, slotKey: "tools" },
  { number: 56, name: "Ramadan & Fasten", route: "/ramadan-fasting", adsAllowed: true, slotKey: "content" },
  { number: 57, name: "Reise-Etikette", route: "/travel-etiquette", adsAllowed: true, slotKey: "content" },
  { number: 58, name: "Sahaba", route: "/sahaba", adsAllowed: true, slotKey: "content" },
  { number: 59, name: "Säulen des Iman", route: "/arkan-al-iman", adsAllowed: true, slotKey: "content" },
  { number: 60, name: "Säulen des Islam", route: "/arkan-al-islam", adsAllowed: true, slotKey: "content" },
  { number: 61, name: "Spenden", route: "/donations", adsAllowed: false, slotKey: null, noteDe: "Keine Ads auf Spenden", noteEn: "No ads on donations" },
  { number: 62, name: "Tagebuch", route: "/diary", adsAllowed: false, slotKey: null, noteDe: "Privat", noteEn: "Private" },
  { number: 63, name: "Tasbih Zähler", route: "/tasbih-counter", adsAllowed: true, slotKey: "tools" },
  { number: 64, name: "Vers-Finder", route: "/verse-finder", adsAllowed: false, slotKey: null, noteDe: "Zeigt Koranverse", noteEn: "Displays Quran verses" },
  { number: 65, name: "Wunder des Korans", route: "/quran-miracles", adsAllowed: true, slotKey: "content", conditional: true, noteDe: "Nur Übersicht/Tool-Ansicht", noteEn: "Overview/tool view only" },
  { number: 66, name: "Zakat-Rechner", route: "/zakat-calculator", adsAllowed: true, slotKey: "zakat" },
  { number: 67, name: "Zivilisation", route: "/civilization", adsAllowed: true, slotKey: "content" },
] as const;

export const EXTRA_PAGE_ADSENSE_MAPPINGS: readonly FeatureAdMappingEntry[] = [
  { name: "Startseite", route: "/", adsAllowed: true, slotKey: "home", noteDe: "Max. 1 manuelle Einheit", noteEn: "Max 1 manual unit" },
  { name: "Blog-Liste & News-Liste", route: "/blog", adsAllowed: true, slotKey: "blogList", noteDe: "Zwischen Karten", noteEn: "Between cards" },
  { name: "Blog-/News-Artikel", route: "/blog/[slug]", adsAllowed: true, slotKey: "blogInArticle", noteDe: "In-Article + Blog End (7534785058)", noteEn: "In-Article + Blog End (7534785058)" },
  { name: "Qibla-Kompass", route: "/qibla", adsAllowed: true, slotKey: "qibla" },
  { name: "Kompass (Alias)", route: "/compass", adsAllowed: true, slotKey: "qibla" },
  { name: "Über uns / Kontakt / Support", route: "/about", adsAllowed: true, slotKey: "content", noteDe: "Dezent, nur am Ende", noteEn: "Discreet, end only" },
  { name: "Login / Register / Passwort", route: "/login", adsAllowed: false, slotKey: null, noteDe: "Auth — immer werbefrei", noteEn: "Auth — always ad-free" },
  { name: "Admin / Profil / Dashboard", route: "/admin", adsAllowed: false, slotKey: null, noteDe: "Privat/Admin", noteEn: "Private/Admin" },
  { name: "Impressum / Datenschutz / AGB", route: "/imprint", adsAllowed: false, slotKey: null, noteDe: "Rechtliches", noteEn: "Legal" },
] as const;

const ROUTE_TO_SLOT_MAP: Record<string, AdSlotKey> = (() => {
  const map: Record<string, AdSlotKey> = {};
  for (const entry of FEATURE_ADSENSE_MAPPINGS) {
    if (entry.adsAllowed && entry.slotKey) {
      map[entry.route] = entry.slotKey;
    }
  }
  // Extra pages & additional app routes
  map["/"] = "home";
  map["/blog"] = "blogList";
  map["/news"] = "blogList";
  map["/qibla"] = "qibla";
  map["/compass"] = "qibla";
  map["/about"] = "content";
  map["/contact"] = "content";
  map["/support"] = "content";
  map["/dreams-in-islam"] = "content";
  map["/islamic-art"] = "content";
  map["/islamic-library"] = "content";
  map["/islamic-miracles"] = "content";
  map["/ladies-special"] = "content";
  map["/missed-fasts"] = "tools";
  map["/hijri-calendar"] = "tools";
  map["/mosque-finder"] = "tools";
  map["/learning-path"] = "tools";
  return map;
})();

export function normalizeAdPath(pathname: string | null | undefined): string {
  if (!pathname) return "";
  const clean = pathname.split("?")[0].split("#")[0];
  return clean.length > 1 ? clean.replace(/\/+$/, "") : clean;
}

export function isBannedAdSenseSlotId(slotId: string | null | undefined): boolean {
  if (!slotId) return false;
  const trimmed = slotId.trim();
  return (BANNED_ADSENSE_SLOT_IDS as readonly string[]).includes(trimmed);
}

export function isValidAdSenseSlotId(slotId: string | null | undefined): boolean {
  if (!slotId) return false;
  const trimmed = slotId.trim();
  return /^\d{6,20}$/.test(trimmed) && !isBannedAdSenseSlotId(trimmed);
}

export function isExcludedAdSensePath(
  pathname: string | null | undefined,
  extraExcludedRoutes?: readonly string[] | null
): boolean {
  const normalized = normalizeAdPath(pathname);
  if (!normalized) return true;
  const checkPrefix = (prefixRaw: string) => {
    const prefix = normalizeAdPath(prefixRaw);
    if (!prefix || prefix === "/") return false;
    return normalized === prefix || normalized.startsWith(`${prefix}/`);
  };
  if (EXCLUDED_ADSENSE_PREFIXES.some(checkPrefix)) return true;
  if (Array.isArray(extraExcludedRoutes) && extraExcludedRoutes.some(checkPrefix)) {
    return true;
  }
  return false;
}

export function isAllowedAdSensePath(
  pathname: string | null | undefined,
  extraExcludedRoutes?: readonly string[] | null
): boolean {
  const normalized = normalizeAdPath(pathname);
  if (!normalized) return false;
  return !isExcludedAdSensePath(normalized, extraExcludedRoutes);
}

/**
 * Central Route → AdSlotKey resolver.
 * - Denylist ALWAYS wins (returns null).
 * - Blog/News articles resolve to "blogInArticle" (handled by article components).
 * - Unknown non-excluded routes default to "content".
 */
export function resolveAdSenseSlotKey(
  pathname: string | null | undefined,
  extraExcludedRoutes?: readonly string[] | null
): AdSlotKey | null {
  const normalized = normalizeAdPath(pathname);
  if (!normalized || isExcludedAdSensePath(normalized, extraExcludedRoutes)) {
    return null;
  }
  if (normalized === "/") return "home";
  if (/^\/(blog|news)\/[^/]+$/.test(normalized)) return "blogInArticle";
  if (ROUTE_TO_SLOT_MAP[normalized]) return ROUTE_TO_SLOT_MAP[normalized];
  // Check prefix match for nested sub-routes
  for (const [route, slotKey] of Object.entries(ROUTE_TO_SLOT_MAP)) {
    if (route !== "/" && normalized.startsWith(`${route}/`)) {
      return slotKey;
    }
  }
  return "content";
}

/**
 * Builds the canonical Firestore payload for `config/siteSettings` containing
 * all 12 active area slot IDs, legacy aliases, publisher ID, and denylist.
 */
export function buildDefaultSiteSettingsAdPayload(
  overrides?: Partial<Record<AdSlotKey, string>>,
  adsEnabled = true
) {
  const pick = (key: AdSlotKey) => {
    const candidate = overrides?.[key]?.trim() ?? "";
    if (candidate === "") return "";
    return isValidAdSenseSlotId(candidate) ? candidate : DEFAULT_ADSENSE_SLOTS[key];
  };
  const home = pick("home");
  const blogList = pick("blogList");
  const blogInArticle = pick("blogInArticle");
  const blogEnd = pick("blogEnd");
  const content = pick("content");
  const prayer = pick("prayer");
  const qibla = pick("qibla");
  const zakat = pick("zakat");
  const khutbah = pick("khutbah");
  const quotes = pick("quotes");
  const community = pick("community");
  const tools = pick("tools");

  return {
    adsEnabled,
    adsenseClientId: ADSENSE_CLIENT_ID,
    adsenseHomeSlotId: home,
    adsenseBlogListSlotId: blogList,
    adsenseBlogInArticleSlotId: blogInArticle,
    adsenseBlogEndSlotId: blogEnd,
    adsenseContentSlotId: content,
    adsensePrayerSlotId: prayer,
    adsenseQiblaSlotId: qibla,
    adsenseZakatSlotId: zakat,
    adsenseKhutbahSlotId: khutbah,
    adsenseQuotesSlotId: quotes,
    adsenseCommunitySlotId: community,
    adsenseToolsSlotId: tools,
    // Legacy backward-compatible aliases
    adsenseSlotId: content,
    adsenseBlogSlotId: blogInArticle,
    adsNoAdRoutes: [...DEFAULT_ADS_NO_AD_ROUTES],
  };
}

/**
 * Lightweight synchronous <head> guard placed immediately BEFORE the static
 * AdSense script tag.
 * - Never gates AdSense or Google's published GDPR CMP behind any custom cookie banner.
 * - On Quran, Mushaf, Verse, Hisnul Muslim, Hadith, Auth, Diary, Donations, Admin & Legal
 *   routes, sets data-ads-blocked="true" and pauses ad requests before paint.
 */
export const INITIAL_ADSENSE_HEAD_SCRIPT = `(function(){try{var p=location.pathname||"/";if(p.length>1)p=p.replace(/\\/+$/,"");var ex=${JSON.stringify(
  EXCLUDED_ADSENSE_PREFIXES
)};var blocked=ex.some(function(x){return p===x||p.indexOf(x+"/")===0;});window.adsbygoogle=window.adsbygoogle||[];if(blocked){document.documentElement.dataset.adsBlocked="true";window.adsbygoogle.pauseAdRequests=1;}else{document.documentElement.dataset.adsBlocked="false";window.adsbygoogle.pauseAdRequests=0;}}catch(e){}})();`;
