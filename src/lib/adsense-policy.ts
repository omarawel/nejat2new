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
  | "homeMid"
  | "homeBottom"
  | "homeInFeed"
  | "multiplex"
  | "blogList"
  | "blogListInFeed2"
  | "blogListInFeed3"
  | "blogInArticle"
  | "articleMid"
  | "blogEnd"
  | "content"
  | "prayer"
  | "qibla"
  | "zakat"
  | "khutbah"
  | "quotes"
  | "community"
  | "tools"
  | "aiTools"
  | "dhikrDua"
  | "calendarRamadan"
  | "historyProphets"
  | "faithBasics"
  | "worshipGuide"
  | "lifeFamily"
  | "arabicNames"
  | "magazine"
  | "news"
  | "authAccount"
  | "aboutSupport"
  | "proPremium";

export type AdSlotFieldName =
  | "adsenseHomeSlotId"
  | "adsenseHomeMidSlotId"
  | "adsenseHomeBottomSlotId"
  | "adsenseHomeInFeedSlotId"
  | "adsenseMultiplexSlotId"
  | "adsenseBlogListSlotId"
  | "adsenseBlogListInFeed2SlotId"
  | "adsenseBlogListInFeed3SlotId"
  | "adsenseBlogInArticleSlotId"
  | "adsenseArticleMidSlotId"
  | "adsenseBlogEndSlotId"
  | "adsenseContentSlotId"
  | "adsensePrayerSlotId"
  | "adsenseQiblaSlotId"
  | "adsenseZakatSlotId"
  | "adsenseKhutbahSlotId"
  | "adsenseQuotesSlotId"
  | "adsenseCommunitySlotId"
  | "adsenseToolsSlotId"
  | "adsenseAiToolsSlotId"
  | "adsenseDhikrDuaSlotId"
  | "adsenseCalendarRamadanSlotId"
  | "adsenseHistoryProphetsSlotId"
  | "adsenseFaithBasicsSlotId"
  | "adsenseWorshipGuideSlotId"
  | "adsenseLifeFamilySlotId"
  | "adsenseArabicNamesSlotId"
  | "adsenseMagazineSlotId"
  | "adsenseNewsSlotId"
  | "adsenseAuthAccountSlotId"
  | "adsenseAboutSupportSlotId"
  | "adsenseProPremiumSlotId";

export type AdSlotFormat = "display" | "in-feed" | "in-article" | "multiplex";

export interface AdSlotDefinition {
  key: AdSlotKey;
  field: AdSlotFieldName;
  name: string;
  defaultSlotId: string;
  usageDe: string;
  usageEn: string;
  format: AdSlotFormat;
  /** Optional placement that stays collapsed/unrendered if no dedicated slot ID is set. */
  optional?: boolean;
  /** Multi-placement slot that must NEVER fall back to another slot ID (prevents duplicate slots on one page). */
  noFallback?: boolean;
}

/**
 * All 32 AdSense config slots for Nejat Pro (Stand: 02.01.2027):
 * - 25 core area slots + 4 active multi-placement slots (29 active IDs)
 * - 3 optional slots (Multiplex, Blog List In-Feed 3, Article Mid) that stay empty/collapsed until created in AdSense.
 * - Plus 2 banned legacy units (Nejat Quran 8081579963, Nejat Hadith 5455416627) that are NEVER used.
 */
export const ADSENSE_SLOT_DEFINITIONS: readonly AdSlotDefinition[] = [
  {
    key: "home",
    field: "adsenseHomeSlotId",
    name: "Nejat Home (Oben)",
    defaultSlotId: "6030131696",
    usageDe: "Startseite Oben — direkt unter dem Hero / ersten Inhaltsblock (eager, nie im Hero)",
    usageEn: "Homepage Top — directly below Hero / first content block (eager, never inside Hero)",
    format: "display",
  },
  {
    key: "homeMid",
    field: "adsenseHomeMidSlotId",
    name: "Nejat Home Mid",
    defaultSlotId: "8805604310",
    usageDe: "Startseite Mitte — zwischen Feature-Grid und Editorial/Daily-Sektion (lazy)",
    usageEn: "Homepage Mid — between Feature grid and Editorial/Daily section (lazy)",
    format: "display",
    noFallback: true,
  },
  {
    key: "homeInFeed",
    field: "adsenseHomeInFeedSlotId",
    name: "Nejat Home InFeed",
    defaultSlotId: "3985144599",
    usageDe: "Startseite In-Feed — zwischen Karten im Editorial-Feed nach der 3. Karte (lazy, fluid)",
    usageEn: "Homepage In-Feed — between cards in Editorial Feed after 3rd card (lazy, fluid)",
    format: "in-feed",
    noFallback: true,
  },
  {
    key: "homeBottom",
    field: "adsenseHomeBottomSlotId",
    name: "Nejat Home Bottom",
    defaultSlotId: "4100072546",
    usageDe: "Startseite Unten — über dem Footer (lazy)",
    usageEn: "Homepage Bottom — above the Footer (lazy)",
    format: "display",
    noFallback: true,
  },
  {
    key: "multiplex",
    field: "adsenseMultiplexSlotId",
    name: "Nejat Multiplex (Optional)",
    defaultSlotId: "",
    usageDe: "Optionales Multiplex-Grid (autorelaxed) über Footer auf Startseite / Artikelende — leer = ausgeblendet",
    usageEn: "Optional Multiplex grid (autorelaxed) above Footer on Homepage / Article end — empty = hidden",
    format: "multiplex",
    optional: true,
    noFallback: true,
  },
  {
    key: "blogList",
    field: "adsenseBlogListSlotId",
    name: "Nejat Blog List (In-Feed 1)",
    defaultSlotId: "3974125638",
    usageDe: "Blog-Liste In-Feed #1 — nach dem 3. Eintrag (nie über der 1. Karte)",
    usageEn: "Blog list In-Feed #1 — after 3rd entry (never above first card)",
    format: "in-feed",
  },
  {
    key: "blogListInFeed2",
    field: "adsenseBlogListInFeed2SlotId",
    name: "Nejat Blog List InFeed 2",
    defaultSlotId: "4180585711",
    usageDe: "Blog-Liste In-Feed #2 — nach dem 6. Eintrag (eigener Slot, kein Duplikat)",
    usageEn: "Blog list In-Feed #2 — after 6th entry (dedicated slot, no duplicate)",
    format: "in-feed",
    noFallback: true,
  },
  {
    key: "blogListInFeed3",
    field: "adsenseBlogListInFeed3SlotId",
    name: "Nejat Blog List InFeed 3 (Optional)",
    defaultSlotId: "",
    usageDe: "Optionaler Blog-Liste In-Feed #3 — nach dem 10. Eintrag — leer = ausgeblendet",
    usageEn: "Optional Blog list In-Feed #3 — after 10th entry — empty = hidden",
    format: "in-feed",
    optional: true,
    noFallback: true,
  },
  {
    key: "blogInArticle",
    field: "adsenseBlogInArticleSlotId",
    name: "Nejat Blog InArticle",
    defaultSlotId: "5016432928",
    usageDe: "Blog-Artikel In-Article — fluid nach den ersten Absätzen",
    usageEn: "Blog articles In-Article — fluid after opening paragraphs",
    format: "in-article",
  },
  {
    key: "articleMid",
    field: "adsenseArticleMidSlotId",
    name: "Nejat Article Mid (Optional)",
    defaultSlotId: "",
    usageDe: "Optionaler Mid-Article-Slot für lange Artikel (>= 7 Absätze) — leer = ausgeblendet",
    usageEn: "Optional Mid-Article slot for long articles (>= 7 paragraphs) — empty = hidden",
    format: "display",
    optional: true,
    noFallback: true,
  },
  {
    key: "blogEnd",
    field: "adsenseBlogEndSlotId",
    name: "Nejat Blog End",
    defaultSlotId: "7534785058",
    usageDe: "Blog-/News-Artikelende — vor Footer/Links",
    usageEn: "Blog/News article end — before footer/links",
    format: "display",
  },
  {
    key: "content",
    field: "adsenseContentSlotId",
    name: "Nejat Content",
    defaultSlotId: "6932149821",
    usageDe: "Allgemeine Content-/Artikel-Seiten (Fallback für unbekannte Content-Routen)",
    usageEn: "General content/article pages (fallback for unknown content routes)",
    format: "display",
  },
  {
    key: "prayer",
    field: "adsensePrayerSlotId",
    name: "Nejat Prayer",
    defaultSlotId: "3967697253",
    usageDe: "Gebet, Gebetszeiten, Arten des Gebets, Gebet pünktlich, Freitagsgebet, Azan",
    usageEn: "Prayer, Prayer Times, Types of Salah, Prayer on Time, Jummah, Adhan",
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
    usageDe: "Islamische Zitate",
    usageEn: "Islamic Quotes",
    format: "display",
  },
  {
    key: "community",
    field: "adsenseCommunitySlotId",
    name: "Nejat Community",
    defaultSlotId: "7997819485",
    usageDe: "Community & Events, Favoriten, Hatim, Konvertiten-Ecke",
    usageEn: "Community & Events, Favorites, Hatim, Reverts Corner",
    format: "display",
  },
  {
    key: "tools",
    field: "adsenseToolsSlotId",
    name: "Nejat Tools",
    defaultSlotId: "7147772242",
    usageDe: "Tools, Quiz, Radio, Erinnerungen, Grußkarte, Auswendiglernen (Fallback für unbekannte Tool-Routen)",
    usageEn: "Tools, Quiz, Radio, Reminders, Greeting Card, Memorization (fallback for unknown tool routes)",
    format: "display",
  },
  {
    key: "aiTools",
    field: "adsenseAiToolsSlotId",
    name: "Nejat AI Tools",
    defaultSlotId: "8860931289",
    usageDe: "KI-Gelehrter, Halal/Haram KI-Checker, Dua-Generator",
    usageEn: "AI Scholar, Halal/Haram AI Checker, Dua Generator",
    format: "display",
  },
  {
    key: "dhikrDua",
    field: "adsenseDhikrDuaSlotId",
    name: "Nejat Dhikr Dua",
    defaultSlotId: "3483859402",
    usageDe: "Adhkar-Tracker, Dhikr & Bittgebete, Dua, Tasbih Zähler",
    usageEn: "Adhkar Tracker, Dhikr & Supplications, Dua, Tasbih Counter",
    format: "display",
  },
  {
    key: "calendarRamadan",
    field: "adsenseCalendarRamadanSlotId",
    name: "Nejat Calendar Ramadan",
    defaultSlotId: "6161305271",
    usageDe: "Islamische Monate, Ramadan & Fasten, Hijri-Kalender, Nachholfasten",
    usageEn: "Islamic Months, Ramadan & Fasting, Hijri Calendar, Missed Fasts",
    format: "display",
  },
  {
    key: "historyProphets",
    field: "adsenseHistoryProphetsSlotId",
    name: "Nejat History Prophets",
    defaultSlotId: "7332227192",
    usageDe: "25 Propheten, Sahaba, Dynastien, Zivilisation, Heilige Stätten, Geschichten, Post über den Propheten",
    usageEn: "25 Prophets, Sahaba, Dynasties, Civilization, Holy Places, Stories, Prophet Post",
    format: "display",
  },
  {
    key: "faithBasics",
    field: "adsenseFaithBasicsSlotId",
    name: "Nejat Faith Basics",
    defaultSlotId: "6217145598",
    usageDe: "Asma-ul Husna, Säulen des Islam & Iman, Jenseits, Bedeutung & Strahlen des Islam",
    usageEn: "Asma-ul Husna, Pillars of Islam & Iman, Hereafter, Meaning & Rays of Islam",
    format: "display",
  },
  {
    key: "worshipGuide",
    field: "adsenseWorshipGuideSlotId",
    name: "Nejat Worship Guide",
    defaultSlotId: "2277900585",
    usageDe: "Wudu, Ghusl, Janazah (dezent am Seitenende), Haddsch & Umrah",
    usageEn: "Wudu, Ghusl, Janazah (discreet footer only), Hajj & Umrah",
    format: "display",
  },
  {
    key: "lifeFamily",
    field: "adsenseLifeFamilySlotId",
    name: "Nejat Life Family",
    defaultSlotId: "8453737173",
    usageDe: "Nikah, Essensregeln, Mode, Akhlaq, Reise, Medizin, Erziehung, Tagebuch (dezent unter Inhalt)",
    usageEn: "Nikah, Food Rules, Fashion, Akhlaq, Travel, Medicine, Education, Diary (discreet below content)",
    format: "display",
  },
  {
    key: "arabicNames",
    field: "adsenseArabicNamesSlotId",
    name: "Nejat Arabic Names",
    defaultSlotId: "2825383851",
    usageDe: "Arabische Grundlagen, Arabische Zahlen, Islamische Namen",
    usageEn: "Arabic Basics, Arabic Numbers, Islamic Names",
    format: "display",
  },
  {
    key: "magazine",
    field: "adsenseMagazineSlotId",
    name: "Nejat Magazine",
    defaultSlotId: "6381485485",
    usageDe: "Magazin-Hub & Islamische Bibliothek",
    usageEn: "Magazine Hub & Islamic Library",
    format: "display",
  },
  {
    key: "news",
    field: "adsenseNewsSlotId",
    name: "Nejat News",
    defaultSlotId: "1285693598",
    usageDe: "News-Liste und News-Artikel",
    usageEn: "News list and News articles",
    format: "display",
  },
  {
    key: "authAccount",
    field: "adsenseAuthAccountSlotId",
    name: "Nejat Auth Account",
    defaultSlotId: "4921686274",
    usageDe: "Login, Register, Passwort, Profil & Dashboard (nur dezent unter dem Formular/Inhalt)",
    usageEn: "Login, Register, Password, Profile & Dashboard (discreet below form/content only)",
    format: "display",
  },
  {
    key: "aboutSupport",
    field: "adsenseAboutSupportSlotId",
    name: "Nejat About Support",
    defaultSlotId: "9007648829",
    usageDe: "Über uns, Kontakt, FAQ, Support, Ambassador, Spenden (dezent am Ende, nie im Checkout)",
    usageEn: "About, Contact, FAQ, Support, Ambassador, Donations (discreet at end, never in checkout)",
    format: "display",
  },
  {
    key: "proPremium",
    field: "adsenseProPremiumSlotId",
    name: "Nejat Pro Premium",
    defaultSlotId: "6628897492",
    usageDe: "Pro / Mitgliedschaft / Preise (nie im Zahlungs-Checkout)",
    usageEn: "Pro / Membership / Pricing (never inside payment checkout)",
    format: "display",
  },
] as const;

export const DEFAULT_ADSENSE_SLOTS: Record<AdSlotKey, string> = {
  home: "6030131696",
  homeMid: "8805604310",
  homeBottom: "4100072546",
  homeInFeed: "3985144599",
  multiplex: "",
  blogList: "3974125638",
  blogListInFeed2: "4180585711",
  blogListInFeed3: "",
  blogInArticle: "5016432928",
  articleMid: "",
  blogEnd: "7534785058",
  content: "6932149821",
  prayer: "3967697253",
  qibla: "3156556340",
  zakat: "2087017259",
  khutbah: "9530393009",
  quotes: "5614510363",
  community: "7997819485",
  tools: "7147772242",
  aiTools: "8860931289",
  dhikrDua: "3483859402",
  calendarRamadan: "6161305271",
  historyProphets: "7332227192",
  faithBasics: "6217145598",
  worshipGuide: "2277900585",
  lifeFamily: "8453737173",
  arabicNames: "2825383851",
  magazine: "6381485485",
  news: "1285693598",
  authAccount: "4921686274",
  aboutSupport: "9007648829",
  proPremium: "6628897492",
};

export interface RoutePlacementSpec {
  placement: string;
  slotKey: AdSlotKey;
  format: AdSlotFormat;
  eager?: boolean;
  optional?: boolean;
  positionDe: string;
  positionEn: string;
}

/**
 * Central Route → Placements configuration (Stand: 02.01.2027).
 * Ensures every route uses distinct slot IDs with zero duplication on the same page.
 */
export const ROUTE_PLACEMENTS_CONFIG: Record<string, readonly RoutePlacementSpec[]> = {
  "/": [
    {
      placement: "home-top",
      slotKey: "home",
      format: "display",
      eager: true,
      positionDe: "Oben — direkt unter dem Hero / ersten Inhaltsblock (nie im Hero)",
      positionEn: "Top — directly below Hero / first content block (never inside Hero)",
    },
    {
      placement: "home-mid",
      slotKey: "homeMid",
      format: "display",
      positionDe: "Mitte — zwischen Feature-Grid und Editorial/Daily-Sektion",
      positionEn: "Mid — between Feature grid and Editorial/Daily section",
    },
    {
      placement: "home-in-feed",
      slotKey: "homeInFeed",
      format: "in-feed",
      positionDe: "In-Feed — zwischen Karten im Editorial-Feed nach der 3. Karte",
      positionEn: "In-Feed — between cards in Editorial Feed after 3rd card",
    },
    {
      placement: "home-bottom",
      slotKey: "homeBottom",
      format: "display",
      positionDe: "Unten — über dem Footer",
      positionEn: "Bottom — above the Footer",
    },
    {
      placement: "home-multiplex",
      slotKey: "multiplex",
      format: "multiplex",
      optional: true,
      positionDe: "Optionales Multiplex-Grid über dem Footer (nur wenn Slot-ID gesetzt)",
      positionEn: "Optional Multiplex grid above the Footer (only when slot ID is set)",
    },
  ],
  "/blog": [
    {
      placement: "blog-list-infeed-1",
      slotKey: "blogList",
      format: "in-feed",
      positionDe: "In-Feed #1 — nach dem 3. Artikel (nie über der 1. Karte)",
      positionEn: "In-Feed #1 — after 3rd article (never above 1st card)",
    },
    {
      placement: "blog-list-infeed-2",
      slotKey: "blogListInFeed2",
      format: "in-feed",
      positionDe: "In-Feed #2 — nach dem 6. Artikel (eigener Slot)",
      positionEn: "In-Feed #2 — after 6th article (dedicated slot)",
    },
    {
      placement: "blog-list-infeed-3",
      slotKey: "blogListInFeed3",
      format: "in-feed",
      optional: true,
      positionDe: "Optionaler In-Feed #3 — nach dem 10. Artikel (nur wenn Slot-ID gesetzt)",
      positionEn: "Optional In-Feed #3 — after 10th article (only when slot ID is set)",
    },
  ],
  "/blog/[slug]": [
    {
      placement: "blog-in-article",
      slotKey: "blogInArticle",
      format: "in-article",
      positionDe: "In-Article — nach den ersten 2 Absätzen",
      positionEn: "In-Article — after opening 2 paragraphs",
    },
    {
      placement: "article-mid",
      slotKey: "articleMid",
      format: "display",
      optional: true,
      positionDe: "Optionaler Mid-Article-Slot bei langen Artikeln (nur wenn Slot-ID gesetzt)",
      positionEn: "Optional Mid-Article slot for long articles (only when slot ID is set)",
    },
    {
      placement: "blog-end",
      slotKey: "blogEnd",
      format: "display",
      positionDe: "Artikelende — vor Related / Footer",
      positionEn: "Article end — before Related / Footer",
    },
    {
      placement: "article-multiplex",
      slotKey: "multiplex",
      format: "multiplex",
      optional: true,
      positionDe: "Optionales Multiplex-Grid unter Artikelende (nur wenn Slot-ID gesetzt)",
      positionEn: "Optional Multiplex grid below article end (only when slot ID is set)",
    },
  ],
};

/**
 * Mandatory route prefixes where ALL Google AdSense ads and internal AdBanner units
 * are strictly forbidden (checked by prefix match; denylist ALWAYS wins).
 *
 * Stand 02.01.2027:
 * - Quran / Mushaf / Verse pages (100% ad-free)
 * - Hisnul Muslim (100% ad-free)
 * - Hadith pages (100% ad-free)
 * - Payment Checkout (/checkout)
 * - Admin (/admin)
 * - Legal texts (/imprint, /privacy, /terms) & Technical (/offline, /api)
 *
 * Auth (/login, /signup, /profile), Diary (/diary), Donations (/donations), and Pricing (/subscribe)
 * are allowed with discreet placement strictly below the form/content (never in checkout).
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
  // Checkout & Admin (100% ad-free)
  "/checkout",
  "/admin",
  // Legal / Technical (100% ad-free)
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
  "/checkout",
  "/admin",
  "/imprint",
  "/privacy",
  "/terms",
  "/offline",
  "/api",
];

/**
 * Routes where ads are allowed ONLY discreetly below the form/content (never above inputs/buttons).
 */
export const DISCREET_AD_PREFIXES = [
  "/login",
  "/signup",
  "/register",
  "/forgot-password",
  "/profile",
  "/dashboard",
  "/diary",
  "/donations",
  "/janazah",
  "/about",
  "/contact",
  "/support",
  "/faq",
  "/subscribe",
  "/et-pricing",
] as const;

export interface FeatureAdMappingEntry {
  number?: number;
  name: string;
  route: string;
  adsAllowed: boolean;
  slotKey: AdSlotKey | null;
  conditional?: boolean;
  discreet?: boolean;
  noteDe?: string;
  noteEn?: string;
}

/**
 * Complete mapping of all 67 Nejat Pro features across the 25 active responsive AdSense area slots
 * (Stand: 02.01.2027).
 */
export const FEATURE_ADSENSE_MAPPINGS: readonly FeatureAdMappingEntry[] = [
  { number: 1, name: "Asma-Ul Husna", route: "/asma-ul-husna", adsAllowed: true, slotKey: "faithBasics" },
  { number: 2, name: "Das Jenseits", route: "/hereafter", adsAllowed: true, slotKey: "faithBasics" },
  { number: 3, name: "Die Strahlen Des Islam", route: "/rays-of-islam", adsAllowed: true, slotKey: "faithBasics" },
  { number: 4, name: "25 Propheten", route: "/prophets", adsAllowed: true, slotKey: "historyProphets" },
  { number: 5, name: "Adhkar-Tracker", route: "/dhikr-tracker", adsAllowed: true, slotKey: "dhikrDua" },
  { number: 6, name: "Ambassador", route: "/ambassador", adsAllowed: true, slotKey: "aboutSupport" },
  { number: 7, name: "Arabische Grundlagen", route: "/arabic-basics", adsAllowed: true, slotKey: "arabicNames" },
  { number: 8, name: "Arabische Zahlen", route: "/arabic-numbers", adsAllowed: true, slotKey: "arabicNames" },
  { number: 9, name: "Arten des Gebets", route: "/types-of-salah", adsAllowed: true, slotKey: "prayer" },
  { number: 10, name: "Auswendiglernen", route: "/memorization", adsAllowed: true, slotKey: "tools", conditional: true, noteDe: "Nur ohne sichtbaren Korantext", noteEn: "Only when no Quran text is shown" },
  { number: 11, name: "Azan", route: "/azan", adsAllowed: true, slotKey: "prayer" },
  { number: 12, name: "Bedeutung des Islam", route: "/islam-meaning", adsAllowed: true, slotKey: "faithBasics" },
  { number: 13, name: "Community & Events", route: "/community", adsAllowed: true, slotKey: "community" },
  { number: 14, name: "Deine Favoriten", route: "/favorites", adsAllowed: true, slotKey: "community" },
  { number: 15, name: "Dhikr & Bittgebete", route: "/dhikr", adsAllowed: true, slotKey: "dhikrDua" },
  { number: 16, name: "Dua", route: "/dua", adsAllowed: true, slotKey: "dhikrDua" },
  { number: 17, name: "Dua-Generator", route: "/dua-generator", adsAllowed: true, slotKey: "aiTools" },
  { number: 18, name: "Dynastien", route: "/islamic-dynasties", adsAllowed: true, slotKey: "historyProphets" },
  { number: 19, name: "Ehe (Nikah)", route: "/nikah", adsAllowed: true, slotKey: "lifeFamily" },
  { number: 20, name: "Erinnerungen", route: "/reminders", adsAllowed: true, slotKey: "tools" },
  { number: 21, name: "Essensregeln", route: "/food-rules", adsAllowed: true, slotKey: "lifeFamily" },
  { number: 22, name: "Finanzen", route: "/finances", adsAllowed: true, slotKey: "zakat" },
  { number: 23, name: "Freitagsgebet", route: "/jummah", adsAllowed: true, slotKey: "prayer" },
  { number: 24, name: "Gebet", route: "/namaz", adsAllowed: true, slotKey: "prayer" },
  { number: 25, name: "Gebet pünktlich", route: "/prayer-on-time", adsAllowed: true, slotKey: "prayer" },
  { number: 26, name: "Gebetswaschung (Wudu)", route: "/wudu", adsAllowed: true, slotKey: "worshipGuide" },
  { number: 27, name: "Gebetszeiten", route: "/prayer-times", adsAllowed: true, slotKey: "prayer" },
  { number: 28, name: "Ghusl", route: "/ghusul", adsAllowed: true, slotKey: "worshipGuide" },
  { number: 29, name: "Grußkarte", route: "/greeting-card", adsAllowed: true, slotKey: "tools" },
  { number: 30, name: "Gute Manieren (Akhlaq)", route: "/akhlaq", adsAllowed: true, slotKey: "lifeFamily" },
  { number: 31, name: "Haddsch & Umrah", route: "/hajj-umrah", adsAllowed: true, slotKey: "worshipGuide" },
  { number: 32, name: "Hadith", route: "/hadith", adsAllowed: false, slotKey: null, noteDe: "Immer werbefrei", noteEn: "Always ad-free" },
  { number: 33, name: "Hadith des Tages", route: "/hadith-of-the-day", adsAllowed: false, slotKey: null, noteDe: "Immer werbefrei", noteEn: "Always ad-free" },
  { number: 34, name: "Halal/Haram KI-Checker", route: "/halal-haram-checker", adsAllowed: true, slotKey: "aiTools" },
  { number: 35, name: "Hatim", route: "/hatim", adsAllowed: true, slotKey: "community", conditional: true, noteDe: "Nur Übersicht/Tool-Ansicht", noteEn: "Overview/tool view only" },
  { number: 36, name: "Heilige Stätten", route: "/holy-places", adsAllowed: true, slotKey: "historyProphets" },
  { number: 37, name: "Heiliger Koran", route: "/quran", adsAllowed: false, slotKey: null, noteDe: "Immer werbefrei", noteEn: "Always ad-free" },
  { number: 38, name: "Hisnul Muslim", route: "/hisnul-muslim", adsAllowed: false, slotKey: null, noteDe: "Immer werbefrei", noteEn: "Always ad-free" },
  { number: 39, name: "Islamische Erziehung", route: "/islamic-education", adsAllowed: true, slotKey: "lifeFamily" },
  { number: 40, name: "Islamische Geschichten", route: "/islamic-stories", adsAllowed: true, slotKey: "historyProphets" },
  { number: 41, name: "Islamische Mode", route: "/islamic-fashion", adsAllowed: true, slotKey: "lifeFamily" },
  { number: 42, name: "Islamische Monate", route: "/islamic-months", adsAllowed: true, slotKey: "calendarRamadan" },
  { number: 43, name: "Islamische Namen", route: "/islamic-names", adsAllowed: true, slotKey: "arabicNames" },
  { number: 44, name: "Islamische Zitate", route: "/islamic-quotes", adsAllowed: true, slotKey: "quotes" },
  { number: 45, name: "Janazah", route: "/janazah", adsAllowed: true, slotKey: "worshipGuide", discreet: true, noteDe: "Dezent, nur am Seitenende", noteEn: "Discreet, footer only" },
  { number: 46, name: "Khutbah der Woche", route: "/khutbah-of-the-week", adsAllowed: true, slotKey: "khutbah" },
  { number: 47, name: "KI-Gelehrter", route: "/insights", adsAllowed: true, slotKey: "aiTools" },
  { number: 48, name: "Konvertiten-Ecke", route: "/reverts-corner", adsAllowed: true, slotKey: "community" },
  { number: 49, name: "Koranvers des Tages", route: "/verse-of-the-day", adsAllowed: false, slotKey: null, noteDe: "Immer werbefrei", noteEn: "Always ad-free" },
  { number: 50, name: "Mushaf (30 Juz)", route: "/quran/mushaf", adsAllowed: false, slotKey: null, noteDe: "Immer werbefrei", noteEn: "Always ad-free" },
  { number: 51, name: "Post über den Propheten", route: "/prophet-post-of-the-day", adsAllowed: true, slotKey: "historyProphets" },
  { number: 52, name: "Prophetische Medizin", route: "/prophetic-medicine", adsAllowed: true, slotKey: "lifeFamily" },
  { number: 53, name: "Quiz", route: "/quiz", adsAllowed: true, slotKey: "tools" },
  { number: 54, name: "Quranische Emotion", route: "/quranic-emotion", adsAllowed: true, slotKey: "content", conditional: true, noteDe: "Nur ohne sichtbaren Vers", noteEn: "Only when no verse is shown" },
  { number: 55, name: "Radio", route: "/radio", adsAllowed: true, slotKey: "tools" },
  { number: 56, name: "Ramadan & Fasten", route: "/ramadan-fasting", adsAllowed: true, slotKey: "calendarRamadan" },
  { number: 57, name: "Reise-Etikette", route: "/travel-etiquette", adsAllowed: true, slotKey: "lifeFamily" },
  { number: 58, name: "Sahaba", route: "/sahaba", adsAllowed: true, slotKey: "historyProphets" },
  { number: 59, name: "Säulen des Iman", route: "/arkan-al-iman", adsAllowed: true, slotKey: "faithBasics" },
  { number: 60, name: "Säulen des Islam", route: "/arkan-al-islam", adsAllowed: true, slotKey: "faithBasics" },
  { number: 61, name: "Spenden", route: "/donations", adsAllowed: true, slotKey: "aboutSupport", discreet: true, noteDe: "Dezent am Ende, nie im Checkout", noteEn: "Discreet at end, never in checkout" },
  { number: 62, name: "Tagebuch", route: "/diary", adsAllowed: true, slotKey: "lifeFamily", discreet: true, noteDe: "Dezent, nur unter dem Inhalt", noteEn: "Discreet, below content only" },
  { number: 63, name: "Tasbih Zähler", route: "/tasbih-counter", adsAllowed: true, slotKey: "dhikrDua" },
  { number: 64, name: "Vers-Finder", route: "/verse-finder", adsAllowed: false, slotKey: null, noteDe: "Zeigt Koranverse — immer werbefrei", noteEn: "Displays Quran verses — always ad-free" },
  { number: 65, name: "Wunder des Korans", route: "/quran-miracles", adsAllowed: true, slotKey: "content", conditional: true, noteDe: "Nur Übersicht (keine Ads bei geöffnetem Vers)", noteEn: "Overview only (hidden when verse is open)" },
  { number: 66, name: "Zakat-Rechner", route: "/zakat-calculator", adsAllowed: true, slotKey: "zakat" },
  { number: 67, name: "Zivilisation", route: "/civilization", adsAllowed: true, slotKey: "historyProphets" },
] as const;

export const EXTRA_PAGE_ADSENSE_MAPPINGS: readonly FeatureAdMappingEntry[] = [
  { name: "Startseite", route: "/", adsAllowed: true, slotKey: "home", noteDe: "Oben (6030131696) + Mitte (8805604310) + In-Feed (3985144599) + Unten (4100072546)", noteEn: "Top (6030131696) + Mid (8805604310) + In-Feed (3985144599) + Bottom (4100072546)" },
  { name: "Blog-Liste", route: "/blog", adsAllowed: true, slotKey: "blogList", noteDe: "In-Feed #1 (3974125638) + In-Feed #2 (4180585711); News-Filter nutzt 1285693598", noteEn: "In-Feed #1 (3974125638) + In-Feed #2 (4180585711); News filter uses 1285693598" },
  { name: "Blog-Artikel", route: "/blog/[slug]", adsAllowed: true, slotKey: "blogInArticle", noteDe: "In-Article (5016432928) + Artikelende (7534785058) + optionale Mid/Multiplex-Slots", noteEn: "In-Article (5016432928) + End (7534785058) + optional Mid/Multiplex slots" },
  { name: "News-Liste & News-Artikel", route: "/news", adsAllowed: true, slotKey: "news", noteDe: "News (1285693598) + Artikelende (7534785058)", noteEn: "News (1285693598) + End (7534785058)" },
  { name: "Magazin-Hub / Bibliothek", route: "/islamic-library", adsAllowed: true, slotKey: "magazine" },
  { name: "Qibla-Kompass", route: "/qibla", adsAllowed: true, slotKey: "qibla" },
  { name: "Kompass (Alias)", route: "/compass", adsAllowed: true, slotKey: "qibla" },
  { name: "Über uns / Kontakt / Support", route: "/about", adsAllowed: true, slotKey: "aboutSupport", discreet: true, noteDe: "Dezent, nur am Ende", noteEn: "Discreet, end only" },
  { name: "Login / Register / Profil / Dashboard", route: "/login", adsAllowed: true, slotKey: "authAccount", discreet: true, noteDe: "Dezent, nur unter dem Formular/Inhalt", noteEn: "Discreet, below form/content only" },
  { name: "Pro / Mitgliedschaft / Preise", route: "/subscribe", adsAllowed: true, slotKey: "proPremium", discreet: true, noteDe: "Dezent am Ende, nie im Checkout", noteEn: "Discreet at end, never in checkout" },
  { name: "Checkout", route: "/checkout", adsAllowed: false, slotKey: null, noteDe: "Zahlungsschritt — immer werbefrei", noteEn: "Payment step — always ad-free" },
  { name: "Admin", route: "/admin", adsAllowed: false, slotKey: null, noteDe: "Admin — immer werbefrei", noteEn: "Admin — always ad-free" },
  { name: "Impressum / Datenschutz / AGB", route: "/imprint", adsAllowed: false, slotKey: null, noteDe: "Rechtstexte — immer werbefrei", noteEn: "Legal texts — always ad-free" },
] as const;

const ROUTE_TO_SLOT_MAP: Record<string, AdSlotKey> = (() => {
  const map: Record<string, AdSlotKey> = {};
  for (const entry of FEATURE_ADSENSE_MAPPINGS) {
    if (entry.adsAllowed && entry.slotKey) {
      map[entry.route] = entry.slotKey;
    }
  }
  // Extra pages, aliases & additional app routes
  map["/"] = "home";
  map["/blog"] = "blogList";
  map["/news"] = "news";
  map["/magazine"] = "magazine";
  map["/islamic-library"] = "magazine";
  map["/qibla"] = "qibla";
  map["/compass"] = "qibla";
  // Auth / Account / Profile (discreet below form/content)
  map["/login"] = "authAccount";
  map["/signup"] = "authAccount";
  map["/register"] = "authAccount";
  map["/forgot-password"] = "authAccount";
  map["/profile"] = "authAccount";
  map["/dashboard"] = "authAccount";
  // About / FAQ / Contact / Support / Donations (discreet at bottom, never checkout)
  map["/about"] = "aboutSupport";
  map["/contact"] = "aboutSupport";
  map["/support"] = "aboutSupport";
  map["/faq"] = "aboutSupport";
  map["/donations"] = "aboutSupport";
  map["/spenden"] = "aboutSupport";
  map["/donate"] = "aboutSupport";
  // Pro / Premium / Pricing (never checkout)
  map["/subscribe"] = "proPremium";
  map["/et-pricing"] = "proPremium";
  // Additional calendar / life / content / tool routes
  map["/hijri-calendar"] = "calendarRamadan";
  map["/missed-fasts"] = "calendarRamadan";
  map["/ladies-special"] = "lifeFamily";
  map["/tagebuch"] = "lifeFamily";
  map["/dreams-in-islam"] = "content";
  map["/islamic-art"] = "content";
  map["/islamic-miracles"] = "content";
  map["/mosque-finder"] = "tools";
  map["/learning-path"] = "tools";
  return map;
})();

const UNKNOWN_TOOL_ROUTE_PATTERN =
  /(tool|checker|calc|calculator|tracker|counter|finder|generator|quiz|converter|planner|timer)/i;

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

export function isDiscreetAdPath(pathname: string | null | undefined): boolean {
  const normalized = normalizeAdPath(pathname);
  if (!normalized) return false;
  return DISCREET_AD_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

/**
 * Central Route → AdSlotKey resolver.
 * - Denylist ALWAYS wins (returns null).
 * - Blog articles resolve to "blogInArticle"; News articles resolve to "news".
 * - Unknown tool-like routes default to "tools" (7147772242).
 * - Unknown content routes default to "content" (6932149821).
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
  if (/^\/blog\/[^/]+$/.test(normalized)) return "blogInArticle";
  if (/^\/news\/[^/]+$/.test(normalized)) return "news";
  if (ROUTE_TO_SLOT_MAP[normalized]) return ROUTE_TO_SLOT_MAP[normalized];
  // Check prefix match for nested sub-routes
  for (const [route, slotKey] of Object.entries(ROUTE_TO_SLOT_MAP)) {
    if (route !== "/" && normalized.startsWith(`${route}/`)) {
      return slotKey;
    }
  }
  if (UNKNOWN_TOOL_ROUTE_PATTERN.test(normalized)) {
    return "tools";
  }
  return "content";
}

/**
 * Builds the canonical Firestore payload for `config/siteSettings` containing
 * all 25 core area slot IDs, 4 active multi-placement slot IDs, 3 optional empty keys,
 * legacy aliases, publisher ID, and denylist.
 */
export function buildDefaultSiteSettingsAdPayload(
  overrides?: Partial<Record<AdSlotKey, string>>,
  adsEnabled = true
) {
  const defByKey = new Map(ADSENSE_SLOT_DEFINITIONS.map((d) => [d.key, d]));

  const pick = (key: AdSlotKey) => {
    const def = defByKey.get(key);
    const hasOverride = overrides !== undefined && Object.prototype.hasOwnProperty.call(overrides, key);
    const candidate = overrides?.[key]?.trim() ?? "";
    if (def?.optional) {
      if (candidate === "") return "";
      return isValidAdSenseSlotId(candidate) ? candidate : "";
    }
    if (hasOverride && candidate === "" && def?.noFallback) {
      return "";
    }
    if (candidate === "") return DEFAULT_ADSENSE_SLOTS[key];
    return isValidAdSenseSlotId(candidate) ? candidate : DEFAULT_ADSENSE_SLOTS[key];
  };

  const payload: Record<string, unknown> = {
    adsEnabled,
    adsenseClientId: ADSENSE_CLIENT_ID,
  };

  for (const def of ADSENSE_SLOT_DEFINITIONS) {
    payload[def.field] = pick(def.key);
  }

  // Legacy backward-compatible aliases
  payload.adsenseSlotId = pick("content");
  payload.adsenseBlogSlotId = pick("blogInArticle");
  payload.adsNoAdRoutes = [...DEFAULT_ADS_NO_AD_ROUTES];

  return payload;
}

/**
 * Lightweight synchronous <head> guard placed immediately BEFORE the static
 * AdSense script tag.
 * - Never gates AdSense or Google's published GDPR CMP behind any custom cookie banner.
 * - On Quran, Mushaf, Verse, Hisnul Muslim, Hadith, Checkout, Admin & Legal routes,
 *   sets data-ads-blocked="true" and pauses ad requests before paint.
 */
export const INITIAL_ADSENSE_HEAD_SCRIPT = `(function(){try{var p=location.pathname||"/";if(p.length>1)p=p.replace(/\\/+$/,"");var ex=${JSON.stringify(
  EXCLUDED_ADSENSE_PREFIXES
)};var blocked=ex.some(function(x){return p===x||p.indexOf(x+"/")===0;});window.adsbygoogle=window.adsbygoogle||[];if(blocked){document.documentElement.dataset.adsBlocked="true";window.adsbygoogle.pauseAdRequests=1;}else{document.documentElement.dataset.adsBlocked="false";window.adsbygoogle.pauseAdRequests=0;}}catch(e){}})();`;
