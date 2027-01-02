"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuthState } from "react-firebase-hooks/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { isAdmin } from "@/lib/admin";
import { getUserSubscription } from "@/lib/user-usage";
import { useLanguage } from "@/components/language-provider";
import {
  ADSENSE_CLIENT_ID,
  ADSENSE_SCRIPT_ID,
  ADSENSE_SCRIPT_SRC,
  ADSENSE_SLOT_DEFINITIONS,
  DEFAULT_ADSENSE_SLOTS,
  isAllowedAdSensePath,
  isBannedAdSenseSlotId,
  isDiscreetAdPath,
  isExcludedAdSensePath,
  isValidAdSenseSlotId,
  normalizeAdPath,
  resolveAdSenseSlotKey,
  type AdSlotKey,
} from "@/lib/adsense-policy";

// Dedicated per-area AdSense Slot IDs (configured via Admin Settings → Firestore, with env/default fallback).
// Banned legacy slots (8081579963 Nejat Quran, 5455416627 Nejat Hadith) are always rejected.
const ENV_SLOTS: Partial<Record<AdSlotKey | "display" | "blog", string>> = {
  display: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID?.trim() || "",
  blog: process.env.NEXT_PUBLIC_ADSENSE_BLOG_SLOT_ID?.trim() || "",
  home: process.env.NEXT_PUBLIC_ADSENSE_HOME_SLOT_ID?.trim() || "",
  blogList: process.env.NEXT_PUBLIC_ADSENSE_BLOG_LIST_SLOT_ID?.trim() || "",
  blogInArticle: process.env.NEXT_PUBLIC_ADSENSE_BLOG_IN_ARTICLE_SLOT_ID?.trim() || "",
  blogEnd: process.env.NEXT_PUBLIC_ADSENSE_BLOG_END_SLOT_ID?.trim() || "",
  content: process.env.NEXT_PUBLIC_ADSENSE_CONTENT_SLOT_ID?.trim() || "",
  prayer: process.env.NEXT_PUBLIC_ADSENSE_PRAYER_SLOT_ID?.trim() || "",
  qibla: process.env.NEXT_PUBLIC_ADSENSE_QIBLA_SLOT_ID?.trim() || "",
  zakat: process.env.NEXT_PUBLIC_ADSENSE_ZAKAT_SLOT_ID?.trim() || "",
  khutbah: process.env.NEXT_PUBLIC_ADSENSE_KHUTBAH_SLOT_ID?.trim() || "",
  quotes: process.env.NEXT_PUBLIC_ADSENSE_QUOTES_SLOT_ID?.trim() || "",
  community: process.env.NEXT_PUBLIC_ADSENSE_COMMUNITY_SLOT_ID?.trim() || "",
  tools: process.env.NEXT_PUBLIC_ADSENSE_TOOLS_SLOT_ID?.trim() || "",
  aiTools: process.env.NEXT_PUBLIC_ADSENSE_AI_TOOLS_SLOT_ID?.trim() || "",
  dhikrDua: process.env.NEXT_PUBLIC_ADSENSE_DHIKR_DUA_SLOT_ID?.trim() || "",
  calendarRamadan: process.env.NEXT_PUBLIC_ADSENSE_CALENDAR_RAMADAN_SLOT_ID?.trim() || "",
  historyProphets: process.env.NEXT_PUBLIC_ADSENSE_HISTORY_PROPHETS_SLOT_ID?.trim() || "",
  faithBasics: process.env.NEXT_PUBLIC_ADSENSE_FAITH_BASICS_SLOT_ID?.trim() || "",
  worshipGuide: process.env.NEXT_PUBLIC_ADSENSE_WORSHIP_GUIDE_SLOT_ID?.trim() || "",
  lifeFamily: process.env.NEXT_PUBLIC_ADSENSE_LIFE_FAMILY_SLOT_ID?.trim() || "",
  arabicNames: process.env.NEXT_PUBLIC_ADSENSE_ARABIC_NAMES_SLOT_ID?.trim() || "",
  magazine: process.env.NEXT_PUBLIC_ADSENSE_MAGAZINE_SLOT_ID?.trim() || "",
  news: process.env.NEXT_PUBLIC_ADSENSE_NEWS_SLOT_ID?.trim() || "",
  authAccount: process.env.NEXT_PUBLIC_ADSENSE_AUTH_ACCOUNT_SLOT_ID?.trim() || "",
  aboutSupport: process.env.NEXT_PUBLIC_ADSENSE_ABOUT_SUPPORT_SLOT_ID?.trim() || "",
  proPremium: process.env.NEXT_PUBLIC_ADSENSE_PRO_PREMIUM_SLOT_ID?.trim() || "",
};

function pickValidSlot(...candidates: Array<string | undefined | null>): string {
  for (const raw of candidates) {
    const trimmed = typeof raw === "string" ? raw.trim() : "";
    if (isValidAdSenseSlotId(trimmed) && !isBannedAdSenseSlotId(trimmed)) {
      return trimmed;
    }
  }
  return "";
}

interface AdsByGoogleQueue extends Array<Record<string, unknown>> {
  pauseAdRequests?: number;
}

type TcfCallback = (tcData: { eventStatus?: string; listenerId?: number }, success: boolean) => void;

declare global {
  interface Window {
    adsbygoogle?: AdsByGoogleQueue;
    __tcfapi?: (
      command: string,
      version: number,
      callback: TcfCallback,
      parameter?: unknown
    ) => void;
  }
}

export { isAllowedAdSensePath, isExcludedAdSensePath };

export function isFeatureAdPath(pathname: string | null): boolean {
  return isAllowedAdSensePath(pathname);
}

export function isBlogListPath(pathname: string | null): boolean {
  const n = normalizeAdPath(pathname);
  return n === "/blog" || n === "/news";
}

export function isBlogArticlePath(pathname: string | null): boolean {
  if (!pathname) return false;
  return /^\/(blog|news)\/[^/]+\/?$/.test(pathname);
}

export function isHomePath(pathname: string | null): boolean {
  return normalizeAdPath(pathname) === "/";
}

function isPreviewHostname(): boolean {
  if (typeof window === "undefined") return false;
  const hostname = window.location.hostname.toLowerCase();
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.endsWith(".run.app") ||
    hostname.endsWith(".local")
  );
}

function setAdRequestsPaused(paused: boolean) {
  if (typeof window === "undefined") return;
  window.adsbygoogle = window.adsbygoogle || [];
  window.adsbygoogle.pauseAdRequests = paused ? 1 : 0;
}

const TOP_LAYOUT_OFFSET_PROPS = ["padding-top", "margin-top", "top"] as const;
const ALL_LAYOUT_OFFSET_PROPS = [
  "padding-top",
  "margin-top",
  "padding-bottom",
  "margin-bottom",
  "top",
  "bottom",
] as const;

function resetAdInjectedLayoutOffsets(includeBottom = false) {
  if (typeof document === "undefined") return;
  const props = includeBottom ? ALL_LAYOUT_OFFSET_PROPS : TOP_LAYOUT_OFFSET_PROPS;
  for (const el of [document.documentElement, document.body]) {
    if (!el) continue;
    for (const prop of props) {
      if (el.style.getPropertyValue(prop)) {
        el.style.removeProperty(prop);
      }
    }
  }
}

function cleanupInjectedAds() {
  if (typeof document === "undefined") return;
  // Never remove Google's GDPR CMP elements (.fc-consent-root / fundingchoicesmessages)
  document
    .querySelectorAll(
      [
        ".google-auto-placed",
        "ins.adsbygoogle",
        ".adsbygoogle-noablate",
        ".grippy-host",
        "[data-anchor-status]",
        "[data-ad-status]",
        "[data-google-query-id]",
        'iframe[id^="aswift_"]',
        'iframe[id^="google_ads_iframe"]',
        'iframe[src*="googlesyndication.com"]',
        'iframe[src*="doubleclick.net"]',
      ].join(",")
    )
    .forEach((node) => node.remove());
  resetAdInjectedLayoutOffsets(true);
}

function observeLayoutOffsets(includeBottom = false, onMutate?: () => void): () => void {
  if (typeof document === "undefined") return () => {};
  const handler = () => {
    resetAdInjectedLayoutOffsets(includeBottom);
    onMutate?.();
  };
  const styleObserver = new MutationObserver(handler);
  styleObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["style"],
  });
  if (document.body) {
    styleObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["style"],
    });
  }
  return () => styleObserver.disconnect();
}

function ensureAdSenseScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof document === "undefined") {
      resolve(false);
      return;
    }

    const existing = (document.getElementById(ADSENSE_SCRIPT_ID) ||
      document.querySelector(
        'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'
      )) as HTMLScriptElement | null;

    if (existing) {
      if (
        existing.dataset.loaded === "true" ||
        typeof window.adsbygoogle !== "undefined"
      ) {
        resolve(true);
        return;
      }
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.id = ADSENSE_SCRIPT_ID;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = ADSENSE_SCRIPT_SRC;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve(true);
    };
    script.onerror = () => {
      script.remove();
      resolve(false);
    };
    document.head.appendChild(script);
  });
}

// ---------------------------------------------------------------------------
// Shared singleton Firestore siteSettings subscription (avoids duplicate
// onSnapshot listeners when multiple ad units render on the same page).
// ---------------------------------------------------------------------------
interface SiteAdSettingsState {
  adsEnabled: boolean | null;
  slotId: string;
  blogSlotId: string;
  areaSlots: Partial<Record<AdSlotKey, string>>;
  noAdRoutes: string[];
}

const INITIAL_SITE_AD_SETTINGS: SiteAdSettingsState = {
  adsEnabled: null,
  slotId: "",
  blogSlotId: "",
  areaSlots: {},
  noAdRoutes: [],
};

let sharedSettings: SiteAdSettingsState = INITIAL_SITE_AD_SETTINGS;
const settingsListeners = new Set<(state: SiteAdSettingsState) => void>();
let firestoreUnsub: (() => void) | null = null;
let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

function notifySettingsListeners() {
  for (const listener of settingsListeners) {
    listener(sharedSettings);
  }
}

function subscribeSiteAdSettings(
  listener: (state: SiteAdSettingsState) => void
): () => void {
  settingsListeners.add(listener);
  listener(sharedSettings);

  if (!firestoreUnsub && typeof window !== "undefined") {
    let settled = false;
    fallbackTimer = setTimeout(() => {
      if (!settled && sharedSettings.adsEnabled === null) {
        sharedSettings = { ...sharedSettings, adsEnabled: true };
        notifySettingsListeners();
      }
    }, 2500);

    firestoreUnsub = onSnapshot(
      doc(db, "config", "siteSettings"),
      (snap) => {
        settled = true;
        if (fallbackTimer) {
          clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
        if (snap.exists()) {
          const d = snap.data();
          const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
          const routes = Array.isArray(d?.adsNoAdRoutes)
            ? d.adsNoAdRoutes.filter((r): r is string => typeof r === "string")
            : [];
          const areaSlots: Partial<Record<AdSlotKey, string>> = {};
          for (const def of ADSENSE_SLOT_DEFINITIONS) {
            areaSlots[def.key] = str(d?.[def.field]);
          }
          sharedSettings = {
            adsEnabled: d?.adsEnabled !== false,
            slotId: str(d?.adsenseSlotId),
            blogSlotId: str(d?.adsenseBlogSlotId),
            areaSlots,
            noAdRoutes: routes,
          };
        } else {
          sharedSettings = {
            ...INITIAL_SITE_AD_SETTINGS,
            adsEnabled: true,
          };
        }
        notifySettingsListeners();
      },
      () => {
        settled = true;
        if (fallbackTimer) {
          clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
        sharedSettings = {
          ...INITIAL_SITE_AD_SETTINGS,
          adsEnabled: true,
        };
        notifySettingsListeners();
      }
    );
  }

  return () => {
    settingsListeners.delete(listener);
    if (settingsListeners.size === 0) {
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      if (firestoreUnsub) {
        firestoreUnsub();
        firestoreUnsub = null;
      }
    }
  };
}

function useQuranTextVisible(): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const check = () => {
      setVisible(document.documentElement.dataset.quranTextVisible === "true");
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-quran-text-visible"],
    });
    return () => observer.disconnect();
  }, []);

  return visible;
}

function useAdEligibility() {
  const [user, authLoading] = useAuthState(auth);
  const [settings, setSettings] = useState<SiteAdSettingsState>(sharedSettings);
  const [userIsAdFree, setUserIsAdFree] = useState<boolean | null>(null);
  const quranTextVisible = useQuranTextVisible();

  useEffect(() => subscribeSiteAdSettings(setSettings), []);

  useEffect(() => {
    let cancelled = false;
    if (authLoading) return;

    if (!user) {
      setUserIsAdFree(false);
      return;
    }

    const checkUser = async () => {
      try {
        const [userIsAdmin, subscription] = await Promise.all([
          isAdmin(user.uid),
          getUserSubscription(user.uid),
        ]);
        if (cancelled) return;
        const adFree =
          userIsAdmin ||
          (subscription?.status === "active" &&
            (subscription.planId === "pro" || subscription.planId === "patron"));
        setUserIsAdFree(adFree);
      } catch {
        if (!cancelled) setUserIsAdFree(false);
      }
    };

    void checkUser();
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const ready = !authLoading && settings.adsEnabled !== null && userIsAdFree !== null;
  const canShowAds =
    ready && settings.adsEnabled === true && userIsAdFree === false && !quranTextVisible;

  const contentFallback = pickValidSlot(
    settings.areaSlots.content,
    ENV_SLOTS.content,
    settings.slotId,
    ENV_SLOTS.display,
    DEFAULT_ADSENSE_SLOTS.content
  );

  const toolsFallback = pickValidSlot(
    settings.areaSlots.tools,
    ENV_SLOTS.tools,
    DEFAULT_ADSENSE_SLOTS.tools,
    contentFallback
  );

  const resolveSlot = (key: AdSlotKey, fallback = contentFallback, legacy?: string): string =>
    pickValidSlot(
      settings.areaSlots[key],
      ENV_SLOTS[key],
      legacy,
      DEFAULT_ADSENSE_SLOTS[key],
      fallback
    );

  const slots: Record<AdSlotKey, string> = {
    home: resolveSlot("home"),
    blogList: resolveSlot("blogList", contentFallback, settings.blogSlotId || ENV_SLOTS.blog),
    blogInArticle: resolveSlot(
      "blogInArticle",
      contentFallback,
      settings.blogSlotId || ENV_SLOTS.blog
    ),
    blogEnd: resolveSlot("blogEnd", contentFallback, settings.blogSlotId || ENV_SLOTS.blog),
    content: contentFallback,
    prayer: resolveSlot("prayer"),
    qibla: resolveSlot("qibla"),
    zakat: resolveSlot("zakat"),
    khutbah: resolveSlot("khutbah"),
    quotes: resolveSlot("quotes"),
    community: resolveSlot("community"),
    tools: toolsFallback,
    aiTools: resolveSlot("aiTools", toolsFallback),
    dhikrDua: resolveSlot("dhikrDua", toolsFallback),
    calendarRamadan: resolveSlot("calendarRamadan"),
    historyProphets: resolveSlot("historyProphets"),
    faithBasics: resolveSlot("faithBasics"),
    worshipGuide: resolveSlot("worshipGuide"),
    lifeFamily: resolveSlot("lifeFamily"),
    arabicNames: resolveSlot("arabicNames", toolsFallback),
    magazine: resolveSlot("magazine"),
    news: resolveSlot("news"),
    authAccount: resolveSlot("authAccount"),
    aboutSupport: resolveSlot("aboutSupport"),
    proPremium: resolveSlot("proPremium"),
  };

  return { ready, canShowAds, slots, noAdRoutes: settings.noAdRoutes, quranTextVisible };
}

/**
 * Global AdSense route manager mounted once in RootLayout.
 * - Unpauses ad requests immediately on eligible routes (including after SPA return from /quran).
 * - Pauses & strips ads (including Auto Ads / Anchor / Vignette) on excluded routes
 *   (/quran, /quran/*, /mushaf, /verse-of-the-day, /verse-finder, /hisnul-muslim,
 *   /hadith, /hadith-of-the-day, /checkout, /admin, Legal) and whenever Quran text is
 *   visible on conditional pages without touching Google's Funding Choices GDPR CMP.
 */
export function AdSenseLoader() {
  const pathname = usePathname();
  const { ready, canShowAds, noAdRoutes, quranTextVisible } = useAdEligibility();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const allowedRoute = isAllowedAdSensePath(pathname, noAdRoutes);

    // Immediately lock down Quran, Mushaf, Verse, Hisnul Muslim, Hadith, Checkout, Admin & Legal routes
    if (!allowedRoute || quranTextVisible) {
      document.documentElement.dataset.adsBlocked = "true";
      setAdRequestsPaused(true);
      cleanupInjectedAds();
      const observer = new MutationObserver(() => {
        cleanupInjectedAds();
      });
      observer.observe(document.body, { childList: true, subtree: true });
      const stopStyleWatch = observeLayoutOffsets(true);
      return () => {
        observer.disconnect();
        stopStyleWatch();
      };
    }

    // Never pause or delete ads on allowed routes while waiting for auth/settings,
    // while keeping the fixed top header protected against top padding offsets.
    if (!ready) {
      document.documentElement.dataset.adsBlocked = "false";
      setAdRequestsPaused(false);
      resetAdInjectedLayoutOffsets(false);
      return observeLayoutOffsets(false);
    }

    if (!canShowAds) {
      document.documentElement.dataset.adsBlocked = "true";
      setAdRequestsPaused(true);
      cleanupInjectedAds();
      const observer = new MutationObserver(() => {
        cleanupInjectedAds();
      });
      observer.observe(document.body, { childList: true, subtree: true });
      const stopStyleWatch = observeLayoutOffsets(true);
      return () => {
        observer.disconnect();
        stopStyleWatch();
      };
    }

    const mainEl = document.querySelector("main");
    const isNotFound =
      mainEl?.getAttribute("data-page-type") === "not-found" ||
      Boolean(mainEl?.querySelector('[data-page-type="not-found"]'));

    if (isNotFound) {
      document.documentElement.dataset.adsBlocked = "true";
      setAdRequestsPaused(true);
      cleanupInjectedAds();
      return observeLayoutOffsets(true);
    }

    document.documentElement.dataset.adsBlocked = "false";
    setAdRequestsPaused(false);
    resetAdInjectedLayoutOffsets(false);
    void ensureAdSenseScript();
    return observeLayoutOffsets(false);
  }, [pathname, ready, canShowAds, noAdRoutes, quranTextVisible]);

  return null;
}

export type AdPlacementId =
  | "homepage-display"
  | "blog-list"
  | "blog-in-article"
  | "blog-end"
  | "content-display"
  | "prayer-display"
  | "qibla-display"
  | "zakat-display"
  | "khutbah-display"
  | "quotes-display"
  | "community-display"
  | "tools-display"
  | "ai-tools-display"
  | "dhikr-dua-display"
  | "calendar-ramadan-display"
  | "history-prophets-display"
  | "faith-basics-display"
  | "worship-guide-display"
  | "life-family-display"
  | "arabic-names-display"
  | "magazine-display"
  | "news-display"
  | "auth-account-display"
  | "about-support-display"
  | "pro-premium-display";

const SLOT_KEY_TO_PLACEMENT: Record<AdSlotKey, AdPlacementId> = {
  home: "homepage-display",
  blogList: "blog-list",
  blogInArticle: "blog-in-article",
  blogEnd: "blog-end",
  content: "content-display",
  prayer: "prayer-display",
  qibla: "qibla-display",
  zakat: "zakat-display",
  khutbah: "khutbah-display",
  quotes: "quotes-display",
  community: "community-display",
  tools: "tools-display",
  aiTools: "ai-tools-display",
  dhikrDua: "dhikr-dua-display",
  calendarRamadan: "calendar-ramadan-display",
  historyProphets: "history-prophets-display",
  faithBasics: "faith-basics-display",
  worshipGuide: "worship-guide-display",
  lifeFamily: "life-family-display",
  arabicNames: "arabic-names-display",
  magazine: "magazine-display",
  news: "news-display",
  authAccount: "auth-account-display",
  aboutSupport: "about-support-display",
  proPremium: "pro-premium-display",
};

interface GoogleAdUnitProps {
  placement: AdPlacementId;
  format: "in-article" | "display";
  slotId: string;
  pathname: string;
  discreet?: boolean;
  className?: string;
}

/**
 * Core SPA-safe & PWA-safe manual AdSense unit.
 * - Remounts cleanly per route via React key (includes pathname + slotId).
 * - Reserves responsive min-height to prevent Cumulative Layout Shift (CLS) while loading.
 * - Collapses cleanly without leaving an empty box if AdSense marks data-ad-status="unfilled".
 * - Executes `(window.adsbygoogle = window.adsbygoogle || []).push({})` strictly ONCE per unit.
 * - Listens to Google Funding Choices TCF v2 consent updates so ads load without page reload.
 * - Never hides ads in installed PWA (`display-mode: standalone`).
 */
function GoogleAdUnit({
  placement,
  format,
  slotId,
  pathname,
  discreet = false,
  className = "",
}: GoogleAdUnitProps) {
  const { language } = useLanguage();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const insRef = useRef<HTMLModElement | null>(null);
  const [unfilled, setUnfilled] = useState(false);

  useEffect(() => {
    const containerEl = containerRef.current;
    const insEl = insRef.current;
    if (!containerEl || !insEl || !slotId) return;
    if (!isValidAdSenseSlotId(slotId) || isBannedAdSenseSlotId(slotId)) return;

    let cancelled = false;
    let pushed = false;
    let tcfListenerId: number | undefined;

    const syncStatus = () => {
      const status = insEl.getAttribute("data-ad-status");
      if (status === "unfilled") {
        setUnfilled(true);
      } else if (status === "filled") {
        setUnfilled(false);
      }
    };

    syncStatus();
    const statusObserver = new MutationObserver(syncStatus);
    statusObserver.observe(insEl, {
      attributes: true,
      attributeFilter: ["data-ad-status"],
    });

    const triggerPush = async (): Promise<boolean> => {
      if (cancelled || pushed) return pushed;
      if (document.documentElement.dataset.adsBlocked === "true") return false;
      if (
        insEl.dataset.nejatPushed === "1" ||
        insEl.getAttribute("data-adsbygoogle-status")
      ) {
        pushed = true;
        return true;
      }
      if (containerEl.offsetWidth === 0) return false;

      const loaded = await ensureAdSenseScript();
      if (cancelled || !loaded) return false;
      if (document.documentElement.dataset.adsBlocked === "true") return false;
      if (
        insEl.dataset.nejatPushed === "1" ||
        insEl.getAttribute("data-adsbygoogle-status")
      ) {
        pushed = true;
        return true;
      }

      pushed = true;
      insEl.dataset.nejatPushed = "1";
      setAdRequestsPaused(false);

      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // AdSense ignores duplicate pushes on fast SPA transitions
      }
      return true;
    };

    let resizeObserver: ResizeObserver | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let retryCount = 0;

    const schedulePush = () => {
      if (cancelled || pushed) return;
      void triggerPush().then((done) => {
        if (done || cancelled) {
          resizeObserver?.disconnect();
          return;
        }
        if (containerEl.offsetWidth === 0 && retryCount < 10) {
          retryCount += 1;
          if (typeof ResizeObserver !== "undefined" && !resizeObserver) {
            resizeObserver = new ResizeObserver(() => {
              if (containerEl.offsetWidth > 0) {
                schedulePush();
              }
            });
            resizeObserver.observe(containerEl);
          }
          retryTimer = setTimeout(schedulePush, 250);
        }
      });
    };

    // Listen for Google Funding Choices TCF v2 consent completion so ads fill without reload
    if (typeof window.__tcfapi === "function") {
      try {
        window.__tcfapi("addEventListener", 2, (tcData, success) => {
          if (cancelled || !success) return;
          if (typeof tcData?.listenerId === "number") {
            tcfListenerId = tcData.listenerId;
          }
          if (
            tcData?.eventStatus === "useractioncomplete" ||
            tcData?.eventStatus === "tcloaded"
          ) {
            setAdRequestsPaused(false);
            if (!pushed) {
              schedulePush();
            }
          }
        });
      } catch {
        // Ignore TCF API unavailability
      }
    }

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io?.disconnect();
            schedulePush();
          }
        },
        { rootMargin: "350px 0px" }
      );
      io.observe(containerEl);
    } else {
      retryTimer = setTimeout(schedulePush, 50);
    }

    return () => {
      cancelled = true;
      statusObserver.disconnect();
      io?.disconnect();
      resizeObserver?.disconnect();
      if (retryTimer) clearTimeout(retryTimer);
      if (typeof tcfListenerId === "number" && typeof window.__tcfapi === "function") {
        try {
          window.__tcfapi("removeEventListener", 2, () => {}, tcfListenerId);
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, [pathname, placement, slotId]);

  const isPreview = isPreviewHostname();
  const label = language === "de" ? "Anzeige" : "Advertisement";
  const minHeightClass = unfilled
    ? "min-h-0 h-0 hidden"
    : format === "in-article"
      ? "min-h-[200px]"
      : discreet
        ? "min-h-[100px]"
        : "min-h-[250px]";
  const insMinHeight =
    format === "in-article" ? "200px" : discreet ? "100px" : "250px";

  return (
    <aside
      ref={containerRef}
      data-ad-placement={placement}
      data-ad-slot={slotId}
      aria-label={label}
      className={
        unfilled
          ? "hidden"
          : `w-full max-w-full overflow-hidden rounded-xl border ${
              discreet ? "border-border/35 bg-muted/10" : "border-border/50 bg-muted/15"
            } px-2 py-2.5 text-center ${className}`
      }
    >
      <div className="mb-1.5 text-[10px] uppercase tracking-wider text-muted-foreground/60 select-none">
        {label}
      </div>
      <div className={`w-full max-w-full overflow-hidden ${minHeightClass}`}>
        {format === "in-article" ? (
          <ins
            ref={insRef}
            className="adsbygoogle"
            style={{
              display: "block",
              textAlign: "center",
              width: "100%",
              minHeight: insMinHeight,
            }}
            data-ad-layout="in-article"
            data-ad-format="fluid"
            data-ad-client={ADSENSE_CLIENT_ID}
            data-ad-slot={slotId}
            {...(isPreview ? { "data-adtest": "on" } : {})}
          />
        ) : (
          <ins
            ref={insRef}
            className="adsbygoogle"
            style={{
              display: "block",
              width: "100%",
              minHeight: insMinHeight,
            }}
            data-ad-client={ADSENSE_CLIENT_ID}
            data-ad-slot={slotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
            {...(isPreview ? { "data-adtest": "on" } : {})}
          />
        )}
      </div>
    </aside>
  );
}

/**
 * Placement: Blog List (3974125638) or News List (1285693598) placed between cards,
 * never above the first card.
 */
export function BlogListGoogleAd({
  variant = "blog",
}: {
  variant?: "blog" | "news";
} = {}) {
  const pathname = usePathname() || "/blog";
  const { ready, canShowAds, slots, noAdRoutes } = useAdEligibility();
  const isNews = variant === "news" || normalizeAdPath(pathname) === "/news";
  const slotId = isNews ? slots.news : slots.blogList;
  const placement: AdPlacementId = isNews ? "news-display" : "blog-list";

  if (!ready || !canShowAds || !slotId || !isAllowedAdSensePath(pathname, noAdRoutes)) {
    return null;
  }

  return (
    <div className="my-8 col-span-full">
      <GoogleAdUnit
        key={`${placement}:${pathname}:${slotId}`}
        placement={placement}
        format="display"
        slotId={slotId}
        pathname={pathname}
      />
    </div>
  );
}

/**
 * Placement: Blog In-Article unit (5016432928, fluid) or News Article unit (1285693598)
 * after opening paragraphs.
 */
export function BlogInArticleGoogleAd({
  variant = "blog",
}: {
  variant?: "blog" | "news";
} = {}) {
  const pathname = usePathname() || "";
  const { ready, canShowAds, slots, noAdRoutes } = useAdEligibility();
  const isNews = variant === "news" || pathname.startsWith("/news/");
  const slotId = isNews ? slots.news : slots.blogInArticle;
  const placement: AdPlacementId = isNews ? "news-display" : "blog-in-article";

  if (!ready || !canShowAds || !slotId || !isAllowedAdSensePath(pathname, noAdRoutes)) {
    return null;
  }

  return (
    <GoogleAdUnit
      key={`${placement}:${pathname}:${slotId}`}
      placement={placement}
      format={isNews ? "display" : "in-article"}
      slotId={slotId}
      pathname={pathname}
      className="my-8"
    />
  );
}

/**
 * Placement: Blog / News End-of-Article unit (7534785058) before Related/Footer.
 */
export function BlogEndGoogleAd() {
  const pathname = usePathname() || "";
  const { ready, canShowAds, slots, noAdRoutes } = useAdEligibility();
  const slotId = slots.blogEnd;

  if (!ready || !canShowAds || !slotId || !isAllowedAdSensePath(pathname, noAdRoutes)) {
    return null;
  }

  return (
    <GoogleAdUnit
      key={`blog-end:${pathname}:${slotId}`}
      placement="blog-end"
      format="display"
      slotId={slotId}
      pathname={pathname}
      className="my-8"
    />
  );
}

/** Backward-compatible alias for BlogInArticleGoogleAd */
export const BlogArticleGoogleAd = BlogInArticleGoogleAd;

/**
 * Placement: Homepage Display unit (6030131696, max 1× below first content block, never in Hero).
 */
export function HomeGoogleAd() {
  const pathname = usePathname() || "/";
  const { ready, canShowAds, slots, noAdRoutes } = useAdEligibility();
  const slotId = slots.home;

  if (
    !ready ||
    !canShowAds ||
    !slotId ||
    !isHomePath(pathname) ||
    !isAllowedAdSensePath(pathname, noAdRoutes)
  ) {
    return null;
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <GoogleAdUnit
        key={`homepage-display:${pathname}:${slotId}`}
        placement="homepage-display"
        format="display"
        slotId={slotId}
        pathname={pathname}
      />
    </div>
  );
}

/**
 * Placement: Area-specific responsive Display AdSense unit below main content/form
 * for all eligible feature & account pages using the central 25-slot Route → Slot map.
 * Automatically skips / (HomeGoogleAd), /blog & /news lists (BlogListGoogleAd),
 * /blog/[slug] & /news/[slug] (BlogInArticleGoogleAd + BlogEndGoogleAd), and ALL
 * denylisted routes (Quran, Mushaf, Verse, Hisnul Muslim, Hadith, Checkout, Admin, Legal).
 */
export function FeatureGoogleAd() {
  const pathname = usePathname() || "";
  const { ready, canShowAds, slots, noAdRoutes } = useAdEligibility();

  const [isNotFoundPage, setIsNotFoundPage] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const mainEl = document.querySelector("main");
    const notFound =
      mainEl?.getAttribute("data-page-type") === "not-found" ||
      Boolean(mainEl?.querySelector('[data-page-type="not-found"]'));
    setIsNotFoundPage(notFound);
  }, [pathname]);

  const slotKey = resolveAdSenseSlotKey(pathname, noAdRoutes);
  const slotId = slotKey ? slots[slotKey] : "";
  const placement = slotKey ? SLOT_KEY_TO_PLACEMENT[slotKey] : "content-display";
  const discreet = isDiscreetAdPath(pathname);

  if (
    !ready ||
    !canShowAds ||
    !slotKey ||
    !slotId ||
    isNotFoundPage ||
    !isAllowedAdSensePath(pathname, noAdRoutes) ||
    isBlogArticlePath(pathname) ||
    isBlogListPath(pathname) ||
    isHomePath(pathname)
  ) {
    return null;
  }

  return (
    <div
      className={
        discreet
          ? "container mx-auto px-3 pt-2 pb-8 sm:px-4 max-w-md sm:max-w-2xl"
          : "container mx-auto px-3 pt-4 pb-8 sm:px-4 max-w-4xl"
      }
    >
      <GoogleAdUnit
        key={`${placement}:${pathname}:${slotId}`}
        placement={placement}
        format="display"
        slotId={slotId}
        pathname={pathname}
        discreet={discreet}
      />
    </div>
  );
}
