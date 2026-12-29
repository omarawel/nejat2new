export type SocialPlatformId =
  | "instagram"
  | "tiktok"
  | "linkedin"
  | "youtube"
  | "facebook"
  | "x"
  | "telegram"
  | "whatsapp"
  | "threads"
  | "snapchat";

export interface SocialPlatformMeta {
  id: SocialPlatformId;
  label: string;
  placeholder: string;
  legacyIconKey: string;
  hoverClass: string;
}

export const SOCIAL_PLATFORMS: SocialPlatformMeta[] = [
  {
    id: "instagram",
    label: "Instagram",
    placeholder: "https://instagram.com/nejatpro",
    legacyIconKey: "InstagramIcon",
    hoverClass: "hover:text-[#E4405F]",
  },
  {
    id: "tiktok",
    label: "TikTok",
    placeholder: "https://tiktok.com/@nejatpro",
    legacyIconKey: "TikTokIcon",
    hoverClass: "hover:text-foreground",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    placeholder: "https://linkedin.com/company/nejatpro",
    legacyIconKey: "LinkedInIcon",
    hoverClass: "hover:text-[#0A66C2]",
  },
  {
    id: "youtube",
    label: "YouTube",
    placeholder: "https://youtube.com/@nejatpro",
    legacyIconKey: "YouTubeIcon",
    hoverClass: "hover:text-[#FF0000]",
  },
  {
    id: "facebook",
    label: "Facebook",
    placeholder: "https://facebook.com/nejatpro",
    legacyIconKey: "FacebookIcon",
    hoverClass: "hover:text-[#1877F2]",
  },
  {
    id: "x",
    label: "X (Twitter)",
    placeholder: "https://x.com/nejatpro",
    legacyIconKey: "XIcon",
    hoverClass: "hover:text-foreground",
  },
  {
    id: "telegram",
    label: "Telegram",
    placeholder: "https://t.me/nejatpro",
    legacyIconKey: "TelegramIcon",
    hoverClass: "hover:text-[#26A5E4]",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    placeholder: "https://whatsapp.com/channel/...",
    legacyIconKey: "WhatsAppIcon",
    hoverClass: "hover:text-[#25D366]",
  },
  {
    id: "threads",
    label: "Threads",
    placeholder: "https://threads.net/@nejatpro",
    legacyIconKey: "ThreadsIcon",
    hoverClass: "hover:text-foreground",
  },
  {
    id: "snapchat",
    label: "Snapchat",
    placeholder: "https://snapchat.com/add/nejatpro",
    legacyIconKey: "SnapchatIcon",
    hoverClass: "hover:text-[#E6C200]",
  },
];

export interface ContactAddressInfo {
  companyName: string;
  street: string; // Straße & Hausnummer (German style)
  postalCode: string; // Postleitzahl (PLZ)
  city: string; // Stadt
  countryDe: string; // Land (Deutsch)
  countryEn: string; // Country (English)
  responsiblePerson: string; // Verantwortlich für den Inhalt
  email: string;
  phone: string;
  website: string;
}

export type SocialLinksMap = Partial<Record<SocialPlatformId, string>>;

export interface SiteContactSettings {
  contactInfo: ContactAddressInfo;
  socialLinks: SocialLinksMap;
}

export const DEFAULT_CONTACT_INFO: ContactAddressInfo = {
  companyName: "Nejat FinTech (Nejat Pro)",
  street: "Irenenstraße 66",
  postalCode: "40468",
  city: "Düsseldorf",
  countryDe: "Deutschland",
  countryEn: "Germany",
  responsiblePerson: "Omar Awel",
  email: "contact@nejatpro.com",
  phone: "+49 1590 6467215",
  website: "https://www.nejatpro.com",
};

export const DEFAULT_CONTACT_SETTINGS: SiteContactSettings = {
  contactInfo: { ...DEFAULT_CONTACT_INFO },
  socialLinks: {},
};

export function isSafeHttpUrl(raw: unknown): raw is string {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function sanitizeText(raw: unknown, maxLen: number, fallback: string): string {
  if (typeof raw !== "string") return fallback;
  const cleaned = raw.replace(/[\r\n\0-\x1f\x7f]+/g, " ").trim();
  return cleaned ? cleaned.slice(0, maxLen) : fallback;
}

export function normalizePhoneHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : "";
}

export function normalizeContactSettings(raw: unknown): SiteContactSettings {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const infoRaw =
    obj.contactInfo && typeof obj.contactInfo === "object"
      ? (obj.contactInfo as Record<string, unknown>)
      : {};
  const socialRaw =
    obj.socialLinks && typeof obj.socialLinks === "object"
      ? (obj.socialLinks as Record<string, unknown>)
      : {};

  const emailCandidate =
    typeof infoRaw.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(infoRaw.email.trim())
      ? infoRaw.email.trim().toLowerCase().slice(0, 254)
      : DEFAULT_CONTACT_INFO.email;

  const websiteCandidate = isSafeHttpUrl(infoRaw.website)
    ? infoRaw.website.trim()
    : DEFAULT_CONTACT_INFO.website;

  const contactInfo: ContactAddressInfo = {
    companyName: sanitizeText(infoRaw.companyName, 160, DEFAULT_CONTACT_INFO.companyName),
    street: sanitizeText(infoRaw.street, 200, DEFAULT_CONTACT_INFO.street),
    postalCode: sanitizeText(infoRaw.postalCode, 20, DEFAULT_CONTACT_INFO.postalCode),
    city: sanitizeText(infoRaw.city, 120, DEFAULT_CONTACT_INFO.city),
    countryDe: sanitizeText(infoRaw.countryDe, 100, DEFAULT_CONTACT_INFO.countryDe),
    countryEn: sanitizeText(infoRaw.countryEn, 100, DEFAULT_CONTACT_INFO.countryEn),
    responsiblePerson: sanitizeText(
      infoRaw.responsiblePerson,
      160,
      DEFAULT_CONTACT_INFO.responsiblePerson
    ),
    email: emailCandidate,
    phone: sanitizeText(infoRaw.phone, 50, DEFAULT_CONTACT_INFO.phone),
    website: websiteCandidate,
  };

  const socialLinks: SocialLinksMap = {};
  for (const platform of SOCIAL_PLATFORMS) {
    const val = socialRaw[platform.id];
    if (typeof val === "string" && isSafeHttpUrl(val)) {
      socialLinks[platform.id] = val.trim();
    }
  }

  return { contactInfo, socialLinks };
}

/**
 * Formats address in strict German postal style:
 *   Street HouseNo.
 *   PLZ City
 *   Country
 */
export function formatGermanAddressLines(
  info: ContactAddressInfo,
  lang: "de" | "en" = "de"
): string[] {
  const country = lang === "de" ? info.countryDe : info.countryEn;
  const cityLine = [info.postalCode, info.city].filter(Boolean).join(" ").trim();
  return [info.street, cityLine, country].filter(Boolean);
}

export function formatGermanAddressInline(
  info: ContactAddressInfo,
  lang: "de" | "en" = "de"
): string {
  return formatGermanAddressLines(info, lang).join(", ");
}

export function getActiveSocialLinks(socialLinks: SocialLinksMap): Array<
  SocialPlatformMeta & { url: string }
> {
  return SOCIAL_PLATFORMS.filter((p) => isSafeHttpUrl(socialLinks[p.id])).map((p) => ({
    ...p,
    url: socialLinks[p.id]!.trim(),
  }));
}

export function resolvePlatformIdFromLegacyIcon(iconKey: string): SocialPlatformId | null {
  const key = iconKey.toLowerCase();
  if (key.includes("instagram")) return "instagram";
  if (key.includes("tiktok")) return "tiktok";
  if (key.includes("linkedin")) return "linkedin";
  if (key.includes("youtube")) return "youtube";
  if (key.includes("facebook")) return "facebook";
  if (key.includes("twitter") || key === "xicon" || key === "x") return "x";
  if (key.includes("telegram")) return "telegram";
  if (key.includes("whatsapp")) return "whatsapp";
  if (key.includes("threads")) return "threads";
  if (key.includes("snapchat")) return "snapchat";
  return null;
}
