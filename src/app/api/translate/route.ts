import { NextRequest, NextResponse } from "next/server";

const ALLOWED_LANGS = new Set([
  "ar",
  "tr",
  "de",
  "en",
  "fr",
  "bs",
  "ur",
  "id",
  "es",
  "am",
  "so",
  "nl",
  "sq",
  "pt",
  "bn",
  "ru",
]);

const MAX_TEXT_LENGTH = 3000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 120;
const CACHE_MAX_ENTRIES = 400;

const ipBuckets = new Map<string, { count: number; resetAt: number }>();
const translationCache = new Map<string, { translatedText: string; provider: string }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    ipBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    return fwd.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function decodeHtmlAndStripTags(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>\s*<p[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&")
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(Number(num)))
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Official Wikimedia Foundation MinT neural machine translation service
 * (100% free, open-source neural models, zero API key required, supports
 * Arabic, Turkish, German, English, Amharic, Somali, Bosnian, Albanian, Urdu, etc.)
 */
async function translateViaWikimediaMint(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string | null> {
  const url = `https://cxserver.wikimedia.org/v2/translate/${encodeURIComponent(
    sourceLang
  )}/${encodeURIComponent(targetLang)}/MinT`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": "NejatPro/1.0 (https://www.nejatpro.com)",
    },
    body: JSON.stringify({
      html: `<p>${escapeHtml(text)}</p>`,
    }),
    signal: AbortSignal.timeout(7500),
    cache: "no-store",
  });

  if (!res.ok) return null;
  const data = (await res.json()) as { contents?: unknown };
  if (typeof data.contents !== "string") return null;

  const cleaned = decodeHtmlAndStripTags(data.contents);
  return cleaned.length > 0 ? cleaned : null;
}

async function translateViaGoogleGtx(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string | null> {
  const qs = new URLSearchParams({
    client: "gtx",
    sl: sourceLang,
    tl: targetLang,
    dt: "t",
    q: text,
  });

  const res = await fetch(
    `https://translate.googleapis.com/translate_a/single?${qs.toString()}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(5500),
      cache: "no-store",
    }
  );

  if (!res.ok) return null;
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("json")) return null;

  const data = (await res.json()) as unknown;
  if (!Array.isArray(data) || !Array.isArray(data[0])) return null;

  const translated = (data[0] as unknown[])
    .map((chunk) => (Array.isArray(chunk) && typeof chunk[0] === "string" ? chunk[0] : ""))
    .join("")
    .trim();

  return translated.length > 0 ? translated : null;
}

async function translateViaMyMemory(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string | null> {
  const qs = new URLSearchParams({
    q: text,
    langpair: `${sourceLang}|${targetLang}`,
  });

  const res = await fetch(
    `https://api.mymemory.translated.net/get?${qs.toString()}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(5500),
      cache: "no-store",
    }
  );

  if (!res.ok) return null;
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("json")) return null;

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

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { ok: false, error: "RATE_LIMITED" },
        { status: 429 }
      );
    }

    const body = (await req.json()) as {
      text?: unknown;
      sourceLang?: unknown;
      targetLang?: unknown;
    };

    if (typeof body.text !== "string") {
      return NextResponse.json(
        { ok: false, error: "INVALID_TEXT" },
        { status: 400 }
      );
    }

    const text = body.text.trim();
    if (!text) {
      return NextResponse.json(
        { ok: false, error: "EMPTY_TEXT" },
        { status: 400 }
      );
    }
    if (text.length > MAX_TEXT_LENGTH) {
      return NextResponse.json(
        { ok: false, error: "TEXT_TOO_LONG" },
        { status: 400 }
      );
    }

    const sourceLang =
      typeof body.sourceLang === "string"
        ? body.sourceLang.trim().toLowerCase().slice(0, 5)
        : "";
    const targetLang =
      typeof body.targetLang === "string"
        ? body.targetLang.trim().toLowerCase().slice(0, 5)
        : "";

    if (!ALLOWED_LANGS.has(sourceLang) || !ALLOWED_LANGS.has(targetLang)) {
      return NextResponse.json(
        { ok: false, error: "UNSUPPORTED_LANGUAGE" },
        { status: 400 }
      );
    }

    if (sourceLang === targetLang) {
      return NextResponse.json({
        ok: true,
        translatedText: text,
        provider: "identity",
      });
    }

    const cacheKey = `${sourceLang}:${targetLang}:${text}`;
    const cached = translationCache.get(cacheKey);
    if (cached) {
      return NextResponse.json({
        ok: true,
        translatedText: cached.translatedText,
        provider: cached.provider,
      });
    }

    const providers: Array<{
      name: string;
      fn: () => Promise<string | null>;
    }> = [
      {
        name: "wikimedia-mint",
        fn: () => translateViaWikimediaMint(text, sourceLang, targetLang),
      },
      {
        name: "google-gtx",
        fn: () => translateViaGoogleGtx(text, sourceLang, targetLang),
      },
      {
        name: "mymemory",
        fn: () => translateViaMyMemory(text, sourceLang, targetLang),
      },
    ];

    for (const provider of providers) {
      try {
        const translatedText = await provider.fn();
        if (translatedText) {
          if (translationCache.size >= CACHE_MAX_ENTRIES) {
            const firstKey = translationCache.keys().next().value;
            if (firstKey) translationCache.delete(firstKey);
          }
          translationCache.set(cacheKey, {
            translatedText,
            provider: provider.name,
          });
          return NextResponse.json({
            ok: true,
            translatedText,
            provider: provider.name,
          });
        }
      } catch {
        // Try next free translation provider
      }
    }

    return NextResponse.json(
      { ok: false, error: "TRANSLATION_UNAVAILABLE" },
      { status: 503 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "BAD_REQUEST" },
      { status: 400 }
    );
  }
}
