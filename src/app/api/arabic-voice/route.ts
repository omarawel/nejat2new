import { NextRequest, NextResponse } from "next/server";

const ALLOWED_LANGS = new Set(["ar", "de", "en"]);
const MAX_TEXT_LENGTH = 200;
const MAX_CACHE_ENTRIES = 300;

const audioCache = new Map<string, Uint8Array>();

function setCachedAudio(key: string, bytes: Uint8Array) {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) {
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(key, bytes);
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawText = (searchParams.get("text") || "").trim();
  const rawLang = (searchParams.get("lang") || "ar").trim().toLowerCase();

  if (!rawText) {
    return NextResponse.json({ error: "Missing text parameter" }, { status: 400 });
  }

  const text = rawText.slice(0, MAX_TEXT_LENGTH);
  const lang = ALLOWED_LANGS.has(rawLang) ? rawLang : "ar";
  const cacheKey = `${lang}:${text}`;

  const cached = audioCache.get(cacheKey);
  if (cached) {
    return new NextResponse(Buffer.from(cached), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400, s-maxage=604800, immutable",
      },
    });
  }

  const upstreamUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
    lang
  )}&q=${encodeURIComponent(text)}`;

  try {
    const response = await fetch(upstreamUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Referer: "https://translate.google.com/",
      },
      cache: "force-cache",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Unable to fetch voice audio" },
        { status: 502 }
      );
    }

    const arrayBuffer = await response.arrayBuffer();
    if (!arrayBuffer || arrayBuffer.byteLength === 0) {
      return NextResponse.json(
        { error: "Empty voice audio response" },
        { status: 502 }
      );
    }

    const bytes = new Uint8Array(arrayBuffer);
    setCachedAudio(cacheKey, bytes);

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400, s-maxage=604800, immutable",
      },
    });
  } catch (error) {
    console.error("Arabic voice proxy error:", error);
    return NextResponse.json(
      { error: "Voice service unavailable" },
      { status: 502 }
    );
  }
}
