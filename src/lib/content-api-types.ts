import { z } from 'zod';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

export const CONTENT_TYPES = ['blog', 'news', 'faq', 'khutbah'] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

export const DAILY_CONTENT_TYPES = [
  'hadith',
  'verse',
  'prophet-post',
  'quote',
  'ramadan-verse',
  'ramadan-hadith',
] as const;
export type DailyContentApiType = (typeof DAILY_CONTENT_TYPES)[number];

export const CONTENT_STATUSES = ['draft', 'published'] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export const CONTENT_LANGUAGES = ['de', 'en'] as const;
export type ContentLanguage = (typeof CONTENT_LANGUAGES)[number];

export const BODY_FORMATS = ['markdown', 'html'] as const;
export type BodyFormat = (typeof BODY_FORMATS)[number];

export interface DailyContentItemDTO {
  id: string;
  type: DailyContentApiType;
  publish_date: string;
  publish_at: string;
  arabic: string | null;
  text_de: string;
  text_en: string;
  surah_de: string | null;
  surah_en: string | null;
  reference: string | null;
  author_de: string | null;
  author_en: string | null;
  title_de: string | null;
  title_en: string | null;
  content_de: string | null;
  content_en: string | null;
  source_de: string | null;
  source_en: string | null;
  image_url: string | null;
  cover_image_url: string | null;
  image_alt: string | null;
  created_at: string;
  updated_at: string;
  public_url: string;
}

export interface WeeklyKhutbahDTO {
  title: string;
  speaker: string;
  date: string;
  summary: string;
  points: string[];
  video_url: string | null;
  image_url: string | null;
  cover_image_url: string | null;
  image_alt: string | null;
  source_post_id: string | null;
  source_post_slug: string | null;
  updated_at: string | null;
  public_url: string;
}

export interface ContentItemDTO {
  id: string;
  type: ContentType;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  body_format: BodyFormat;
  cover_image_url: string | null;
  image_url: string | null;
  image_alt: string | null;
  category: string | null;
  tags: string[];
  language: ContentLanguage;
  translation_group_id: string | null;
  status: ContentStatus;
  seo_title: string | null;
  meta_description: string | null;
  sources: string[];
  author: string;
  speaker: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  public_url: string;
}

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:') return true;
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

const optionalUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine((val) => val === '' || isSafeHttpUrl(val), {
    message: 'Must be a valid https:// URL.',
  })
  .nullable()
  .optional();

const optionalImageAltSchema = z.string().trim().max(300).nullable().optional();

export function resolveOptionalImageInput(input: {
  cover_image_url?: string | null;
  image_url?: string | null;
}): { provided: boolean; value: string | null } {
  const hasCover = input.cover_image_url !== undefined;
  const hasImage = input.image_url !== undefined;
  if (!hasCover && !hasImage) {
    return { provided: false, value: null };
  }
  const raw = hasCover ? input.cover_image_url : input.image_url;
  const cleaned = typeof raw === 'string' && raw.trim().length > 0 ? raw.trim() : null;
  return { provided: true, value: cleaned };
}

const optionalIsoDateSchema = z
  .string()
  .trim()
  .refine((val) => val === '' || !Number.isNaN(Date.parse(val)), {
    message: 'published_at must be a valid ISO 8601 date string.',
  })
  .nullable()
  .optional();

export const createContentSchema = z
  .object({
    type: z.enum(CONTENT_TYPES).default('blog'),
    title: z.string().trim().min(2, 'title must be at least 2 characters.').max(300),
    slug: z
      .string()
      .trim()
      .min(2)
      .max(200)
      .regex(SLUG_REGEX, 'slug may only contain lowercase letters, numbers, and hyphens.')
      .optional(),
    excerpt: z.string().trim().max(1000).optional().default(''),
    body: z.string().min(1, 'body is required.').max(200000),
    body_format: z.enum(BODY_FORMATS).optional(),
    cover_image_url: optionalUrlSchema,
    image_url: optionalUrlSchema,
    image_alt: optionalImageAltSchema,
    category: z.string().trim().max(100).nullable().optional(),
    tags: z.array(z.string().trim().min(1).max(60)).max(20).optional().default([]),
    language: z.enum(CONTENT_LANGUAGES).default('de'),
    translation_group_id: z
      .string()
      .trim()
      .max(128)
      .refine((v) => v === '' || SAFE_ID_REGEX.test(v), {
        message: 'translation_group_id may only contain letters, numbers, hyphens, and underscores.',
      })
      .nullable()
      .optional(),
    status: z.enum(CONTENT_STATUSES).default('draft'),
    seo_title: z.string().trim().max(160).nullable().optional(),
    meta_description: z.string().trim().max(320).nullable().optional(),
    sources: z.array(z.string().trim().min(1).max(300)).max(30).optional().default([]),
    author: z.string().trim().min(1).max(150).optional(),
    speaker: z.string().trim().max(200).nullable().optional(),
    published_at: optionalIsoDateSchema,
  })
  .strict();

export const updateContentSchema = z
  .object({
    type: z.enum(CONTENT_TYPES).optional(),
    title: z.string().trim().min(2).max(300).optional(),
    slug: z
      .string()
      .trim()
      .min(2)
      .max(200)
      .regex(SLUG_REGEX, 'slug may only contain lowercase letters, numbers, and hyphens.')
      .optional(),
    excerpt: z.string().trim().max(1000).optional(),
    body: z.string().min(1).max(200000).optional(),
    body_format: z.enum(BODY_FORMATS).optional(),
    cover_image_url: optionalUrlSchema,
    image_url: optionalUrlSchema,
    image_alt: optionalImageAltSchema,
    category: z.string().trim().max(100).nullable().optional(),
    tags: z.array(z.string().trim().min(1).max(60)).max(20).optional(),
    language: z.enum(CONTENT_LANGUAGES).optional(),
    translation_group_id: z
      .string()
      .trim()
      .max(128)
      .refine((v) => v === '' || SAFE_ID_REGEX.test(v), {
        message: 'translation_group_id may only contain letters, numbers, hyphens, and underscores.',
      })
      .nullable()
      .optional(),
    status: z.enum(CONTENT_STATUSES).optional(),
    seo_title: z.string().trim().max(160).nullable().optional(),
    meta_description: z.string().trim().max(320).nullable().optional(),
    sources: z.array(z.string().trim().min(1).max(300)).max(30).optional(),
    author: z.string().trim().min(1).max(150).optional(),
    speaker: z.string().trim().max(200).nullable().optional(),
    published_at: optionalIsoDateSchema,
  })
  .strict();

export const listContentQuerySchema = z.object({
  type: z.enum(CONTENT_TYPES).optional(),
  status: z.enum(CONTENT_STATUSES).optional(),
  category: z.string().trim().max(100).optional(),
  language: z.enum(CONTENT_LANGUAGES).optional(),
  translation_group_id: z.string().trim().max(128).optional(),
  slug: z.string().trim().max(200).optional(),
  search: z.string().trim().max(200).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export function detectBodyFormat(body: string, explicit?: BodyFormat): BodyFormat {
  if (explicit === 'html' || explicit === 'markdown') {
    return explicit;
  }
  const hasHtmlBlockTags = /<\s*(p|h[1-6]|div|section|article|ul|ol|li|blockquote|table|br|strong|em|a|img|pre|code|span)\b[^>]*>/i.test(
    body
  );
  return hasHtmlBlockTags ? 'html' : 'markdown';
}

const ARABIC_CHAR_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

export function containsArabic(text: string): boolean {
  return ARABIC_CHAR_REGEX.test(text);
}

export function isPrimarilyRtl(text: string): boolean {
  const letters = text.match(/\p{L}/gu);
  if (!letters || letters.length === 0) return false;
  const arabicCount = letters.filter((ch) => ARABIC_CHAR_REGEX.test(ch)).length;
  return arabicCount / letters.length > 0.35;
}

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'p',
    'br',
    'hr',
    'blockquote',
    'pre',
    'code',
    'ul',
    'ol',
    'li',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'del',
    'mark',
    'small',
    'sub',
    'sup',
    'a',
    'img',
    'figure',
    'figcaption',
    'table',
    'thead',
    'tbody',
    'tfoot',
    'tr',
    'th',
    'td',
    'div',
    'span',
    'section',
    'article',
    'dl',
    'dt',
    'dd',
  ],
  allowedAttributes: {
    '*': ['dir', 'lang'],
    a: ['href', 'title', 'target', 'rel', 'dir', 'lang'],
    img: ['src', 'alt', 'title', 'width', 'height', 'loading', 'dir', 'lang'],
    code: ['class', 'dir', 'lang'],
    pre: ['class', 'dir', 'lang'],
    th: ['colspan', 'rowspan', 'align', 'dir', 'lang'],
    td: ['colspan', 'rowspan', 'align', 'dir', 'lang'],
  },
  allowedSchemes: ['https', 'http', 'mailto'],
  allowedSchemesByTag: {
    img: ['https'],
    a: ['https', 'http', 'mailto'],
  },
  allowProtocolRelative: false,
  disallowedTagsMode: 'discard',
  transformTags: {
    a: (tagName, attribs) => {
      const href = attribs.href || '';
      const isExternal = /^https?:\/\//i.test(href) && !href.includes('nejatpro.com');
      return {
        tagName,
        attribs: {
          ...attribs,
          ...(isExternal ? { rel: 'noopener noreferrer nofollow', target: '_blank' } : {}),
        },
      };
    },
    p: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, dir: attribs.dir || 'auto' },
    }),
    blockquote: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, dir: attribs.dir || 'auto' },
    }),
    li: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, dir: attribs.dir || 'auto' },
    }),
  },
  exclusiveFilter: (frame) => {
    if (frame.tag === 'img' && (!frame.attribs.src || !isSafeHttpUrl(frame.attribs.src))) {
      return true;
    }
    if (frame.tag === 'code' && frame.attribs.class) {
      if (!/^language-[a-z0-9_-]+$/i.test(frame.attribs.class)) {
        delete frame.attribs.class;
      }
    }
    return false;
  },
};

export function sanitizeContentHtml(html: string): string {
  return sanitizeHtml(html, SANITIZE_OPTIONS).trim();
}

export function sanitizeContentBody(body: string, format: BodyFormat): string {
  const normalized = body.replace(/\r\n/g, '\n').trim();
  if (format === 'html') {
    return sanitizeContentHtml(normalized);
  }
  // For markdown, preserve clean markdown source while stripping raw dangerous HTML tags/scripts
  return sanitizeHtml(normalized, {
    ...SANITIZE_OPTIONS,
    // Keep markdown syntax characters untouched (avoid double-escaping '>' for blockquotes)
    parser: {
      decodeEntities: false,
    },
  })
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&')
    .trim();
}

export function renderContentToSafeHtml(body: string, format?: BodyFormat): string {
  const detected = detectBodyFormat(body, format);
  if (detected === 'html') {
    return sanitizeContentHtml(body);
  }
  const rawHtml = marked.parse(body, {
    gfm: true,
    breaks: true,
    async: false,
  }) as string;
  return sanitizeContentHtml(rawHtml);
}

export function stripToPlainText(body: string, maxLength = 220): string {
  const html = renderContentToSafeHtml(body);
  const text = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= maxLength) return text;
  return `${text.slice(0, Math.max(0, maxLength - 3)).trimEnd()}...`;
}

export function slugifyTitle(title: string): string {
  const transliterated = title
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);

  if (transliterated.length >= 2) {
    return transliterated;
  }
  // Fallback for Arabic-only titles
  return `post-${Date.now().toString(36)}`;
}

export function sanitizeTagsOrSources(values: string[] | undefined, maxCount: number, maxLen: number): string[] {
  if (!Array.isArray(values)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of values) {
    const clean = item.trim().replace(/\s+/g, ' ').slice(0, maxLen);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= maxCount) break;
  }
  return out;
}

export function isValidFirestoreDocId(id: string): boolean {
  return SAFE_ID_REGEX.test(id);
}

const DAILY_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidCalendarDate(dateStr: string): boolean {
  if (!DAILY_DATE_REGEX.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/**
 * Converts a YYYY-MM-DD date string (or today's UTC date if omitted) to
 * 12:00:00 UTC on that calendar day so browser queries using local midnight
 * ranges match reliably across European, African, Middle Eastern, and US timezones.
 */
export function parseDailyPublishDate(dateStr?: string | null): { date: Date; isoDate: string } {
  if (dateStr && isValidCalendarDate(dateStr)) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return {
      date: new Date(Date.UTC(y, m - 1, d, 12, 0, 0)),
      isoDate: dateStr,
    };
  }
  const now = new Date();
  const isoDate = now.toISOString().slice(0, 10);
  const [y, m, d] = isoDate.split('-').map(Number);
  return {
    date: new Date(Date.UTC(y, m - 1, d, 12, 0, 0)),
    isoDate,
  };
}

export function sanitizePlainTextField(raw: string, maxLength = 4000): string {
  return sanitizeHtml(raw, { allowedTags: [], allowedAttributes: {} })
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .trim()
    .slice(0, maxLength);
}

const optionalPlainField = (maxLen: number) =>
  z.string().trim().max(maxLen).nullable().optional();

const DAILY_TYPE_ALIASES: Record<string, DailyContentApiType> = {
  hadith: 'hadith',
  hadiths: 'hadith',
  'hadith-of-the-day': 'hadith',
  verse: 'verse',
  verses: 'verse',
  quran: 'verse',
  ayah: 'verse',
  ayat: 'verse',
  'verse-of-the-day': 'verse',
  'quran-verse': 'verse',
  quote: 'quote',
  quotes: 'quote',
  'daily-quote': 'quote',
  'prophet-post': 'prophet-post',
  prophet: 'prophet-post',
  seerah: 'prophet-post',
  'ramadan-verse': 'ramadan-verse',
  'ramadan-hadith': 'ramadan-hadith',
};

export function normalizeDailyContentType(raw: unknown): DailyContentApiType | undefined {
  if (typeof raw !== 'string') return undefined;
  return DAILY_TYPE_ALIASES[raw.trim().toLowerCase()];
}

const normalizedDailyTypeSchema = z.preprocess(
  (val) => (typeof val === 'string' ? normalizeDailyContentType(val) ?? val : val),
  z.enum(DAILY_CONTENT_TYPES)
);

export const createDailyContentSchema = z
  .object({
    type: normalizedDailyTypeSchema,
    publish_date: z
      .string()
      .trim()
      .refine((v) => v === '' || isValidCalendarDate(v), {
        message: 'publish_date must be a valid YYYY-MM-DD calendar date.',
      })
      .optional(),
    replace_existing_for_date: z.boolean().optional().default(true),
    arabic: optionalPlainField(6000),
    text_de: optionalPlainField(6000),
    text_en: optionalPlainField(6000),
    surah_de: optionalPlainField(200),
    surah_en: optionalPlainField(200),
    reference: optionalPlainField(300),
    author_de: optionalPlainField(200),
    author_en: optionalPlainField(200),
    title_de: optionalPlainField(300),
    title_en: optionalPlainField(300),
    content_de: optionalPlainField(12000),
    content_en: optionalPlainField(12000),
    source_de: optionalPlainField(300),
    source_en: optionalPlainField(300),
    image_url: optionalUrlSchema,
    cover_image_url: optionalUrlSchema,
    image_alt: optionalImageAltSchema,
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.type === 'prophet-post') {
      if (!data.title_de || data.title_de.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['title_de'],
          message: 'title_de is required for prophet-post.',
        });
      }
      if (!data.title_en || data.title_en.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['title_en'],
          message: 'title_en is required for prophet-post.',
        });
      }
      const bodyDe = data.content_de || data.text_de;
      const bodyEn = data.content_en || data.text_en;
      if (!bodyDe || bodyDe.length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['content_de'],
          message: 'content_de (or text_de) is required for prophet-post.',
        });
      }
      if (!bodyEn || bodyEn.length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['content_en'],
          message: 'content_en (or text_en) is required for prophet-post.',
        });
      }
    } else {
      if (!data.text_de || data.text_de.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['text_de'],
          message: `text_de is required for ${data.type}.`,
        });
      }
      if (!data.text_en || data.text_en.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['text_en'],
          message: `text_en is required for ${data.type}.`,
        });
      }
    }
  });

export const updateDailyContentSchema = z
  .object({
    publish_date: z
      .string()
      .trim()
      .refine((v) => isValidCalendarDate(v), {
        message: 'publish_date must be a valid YYYY-MM-DD calendar date.',
      })
      .optional(),
    arabic: optionalPlainField(6000),
    text_de: optionalPlainField(6000),
    text_en: optionalPlainField(6000),
    surah_de: optionalPlainField(200),
    surah_en: optionalPlainField(200),
    reference: optionalPlainField(300),
    author_de: optionalPlainField(200),
    author_en: optionalPlainField(200),
    title_de: optionalPlainField(300),
    title_en: optionalPlainField(300),
    content_de: optionalPlainField(12000),
    content_en: optionalPlainField(12000),
    source_de: optionalPlainField(300),
    source_en: optionalPlainField(300),
    image_url: optionalUrlSchema,
    cover_image_url: optionalUrlSchema,
    image_alt: optionalImageAltSchema,
  })
  .strict();

export const listDailyContentQuerySchema = z.object({
  type: normalizedDailyTypeSchema.optional(),
  date: z
    .string()
    .trim()
    .refine((v) => isValidCalendarDate(v), {
      message: 'date must be YYYY-MM-DD.',
    })
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

export const updateWeeklyKhutbahSchema = z
  .object({
    title: z.string().trim().min(2).max(240),
    speaker: z.string().trim().min(2).max(160),
    date: z
      .string()
      .trim()
      .refine((v) => isValidCalendarDate(v), {
        message: 'date must be a valid YYYY-MM-DD calendar date.',
      })
      .optional(),
    summary: z.string().trim().min(10).max(4000),
    points: z.array(z.string().trim().min(2).max(500)).min(1).max(12),
    video_url: optionalUrlSchema,
    image_url: optionalUrlSchema,
    cover_image_url: optionalUrlSchema,
    image_alt: optionalImageAltSchema,
  })
  .strict();

export const patchWeeklyKhutbahSchema = z
  .object({
    title: z.string().trim().min(2).max(240).optional(),
    speaker: z.string().trim().min(2).max(160).optional(),
    date: z
      .string()
      .trim()
      .refine((v) => isValidCalendarDate(v), {
        message: 'date must be a valid YYYY-MM-DD calendar date.',
      })
      .optional(),
    summary: z.string().trim().min(10).max(4000).optional(),
    points: z.array(z.string().trim().min(2).max(500)).min(1).max(12).optional(),
    video_url: optionalUrlSchema,
    image_url: optionalUrlSchema,
    cover_image_url: optionalUrlSchema,
    image_alt: optionalImageAltSchema,
  })
  .strict();

