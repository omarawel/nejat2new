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
  DEFAULT_ADSENSE_SLOTS,
  isAllowedAdSensePath,
  isBannedAdSenseSlotId,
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

declare global {
  interface Window {
    adsbygoogle?: AdsByGoogleQueue;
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

const AD_LAYOUT_OFFSET_PROPS = [
  "padding-top",
  "margin-top",
  "padding-bottom",
  "margin-bottom",
  "top",
  "bottom",
] as const;

function resetAdInjectedLayoutOffsets() {
  if (typeof document === "undefined") return;
  for (const el of [document.documentElement, document.body]) {
    if (!el) continue;
    for (const prop of AD_LAYOUT_OFFSET_PROPS) {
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
  resetAdInjectedLayoutOffsets();
}

function observeLayoutOffsets(onMutate?: () => void): () => void {
  if (typeof document === "undefined") return () => {};
  const handler = () => {
    resetAdInjectedLayoutOffsets();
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
  homeSlotId: string;
  blogListSlotId: string;
  blogInArticleSlotId: string;
  blogEndSlotId: string;
  contentSlotId: string;
  prayerSlotId: string;
  qiblaSlotId: string;
  zakatSlotId: string;
  khutbahSlotId: string;
  quotesSlotId: string;
  communitySlotId: string;
  toolsSlotId: string;
  noAdRoutes: string[];
}

const INITIAL_SITE_AD_SETTINGS: SiteAdSettingsState = {
  adsEnabled: null,
  slotId: "",
  blogSlotId: "",
  homeSlotId: "",
  blogListSlotId: "",
  blogInArticleSlotId: "",
  blogEndSlotId: "",
  contentSlotId: "",
  prayerSlotId: "",
  qiblaSlotId: "",
  zakatSlotId: "",
  khutbahSlotId: "",
  quotesSlotId: "",
  communitySlotId: "",
  toolsSlotId: "",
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
          sharedSettings = {
            adsEnabled: d?.adsEnabled !== false,
            slotId: str(d?.adsenseSlotId),
            blogSlotId: str(d?.adsenseBlogSlotId),
            homeSlotId: str(d?.adsenseHomeSlotId),
            blogListSlotId: str(d?.adsenseBlogListSlotId),
            blogInArticleSlotId: str(d?.adsenseBlogInArticleSlotId),
            blogEndSlotId: str(d?.adsenseBlogEndSlotId),
            contentSlotId: str(d?.adsenseContentSlotId),
            prayerSlotId: str(d?.adsensePrayerSlotId),
            qiblaSlotId: str(d?.adsenseQiblaSlotId),
            zakatSlotId: str(d?.adsenseZakatSlotId),
            khutbahSlotId: str(d?.adsenseKhutbahSlotId),
            quotesSlotId: str(d?.adsenseQuotesSlotId),
            communitySlotId: str(d?.adsenseCommunitySlotId),
            toolsSlotId: str(d?.adsenseToolsSlotId),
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
    settings.contentSlotId,
    ENV_SLOTS.content,
    settings.slotId,
    ENV_SLOTS.display,
    DEFAULT_ADSENSE_SLOTS.content
  );

  const slots: Record<AdSlotKey, string> = {
    home: pickValidSlot(
      settings.homeSlotId,
      ENV_SLOTS.home,
      DEFAULT_ADSENSE_SLOTS.home,
      contentFallback
    ),
    blogList: pickValidSlot(
      settings.blogListSlotId,
      ENV_SLOTS.blogList,
      settings.blogSlotId,
      ENV_SLOTS.blog,
      DEFAULT_ADSENSE_SLOTS.blogList,
      contentFallback
    ),
    blogInArticle: pickValidSlot(
      settings.blogInArticleSlotId,
      ENV_SLOTS.blogInArticle,
      settings.blogSlotId,
      ENV_SLOTS.blog,
      DEFAULT_ADSENSE_SLOTS.blogInArticle,
      contentFallback
    ),
    blogEnd: pickValidSlot(
      settings.blogEndSlotId,
      ENV_SLOTS.blogEnd,
      settings.blogSlotId,
      ENV_SLOTS.blog,
      DEFAULT_ADSENSE_SLOTS.blogEnd,
      contentFallback
    ),
    content: contentFallback,
    prayer: pickValidSlot(
      settings.prayerSlotId,
      ENV_SLOTS.prayer,
      DEFAULT_ADSENSE_SLOTS.prayer,
      contentFallback
    ),
    qibla: pickValidSlot(
      settings.qiblaSlotId,
      ENV_SLOTS.qibla,
      DEFAULT_ADSENSE_SLOTS.qibla,
      contentFallback
    ),
    zakat: pickValidSlot(
      settings.zakatSlotId,
      ENV_SLOTS.zakat,
      DEFAULT_ADSENSE_SLOTS.zakat,
      contentFallback
    ),
    khutbah: pickValidSlot(
      settings.khutbahSlotId,
      ENV_SLOTS.khutbah,
      DEFAULT_ADSENSE_SLOTS.khutbah,
      contentFallback
    ),
    quotes: pickValidSlot(
      settings.quotesSlotId,
      ENV_SLOTS.quotes,
      DEFAULT_ADSENSE_SLOTS.quotes,
      contentFallback
    ),
    community: pickValidSlot(
      settings.communitySlotId,
      ENV_SLOTS.community,
      DEFAULT_ADSENSE_SLOTS.community,
      contentFallback
    ),
    tools: pickValidSlot(
      settings.toolsSlotId,
      ENV_SLOTS.tools,
      DEFAULT_ADSENSE_SLOTS.tools,
      contentFallback
    ),
  };

  return { ready, canShowAds, slots, noAdRoutes: settings.noAdRoutes, quranTextVisible };
}

/**
 * Global AdSense route manager mounted once in RootLayout.
 * - Unpauses ad requests immediately on eligible routes (including after SPA return from /quran).
 * - Pauses & strips ads on excluded routes (/quran, /quran/*, /hisnul-muslim, /hadith,
 *   /login, /diary, /donations, /admin, Legal, etc.) and whenever Quran text is visible
 *   on conditional pages without touching Google's Funding Choices GDPR CMP.
 */
export function AdSenseLoader() {
  const pathname = usePathname();
  const { ready, canShowAds, noAdRoutes, quranTextVisible } = useAdEligibility();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const allowedRoute = isAllowedAdSensePath(pathname, noAdRoutes);

    // Immediately lock down Quran, Hisnul Muslim, Hadith, Auth, Diary, Donations, Admin & Legal routes
    if (!allowedRoute || quranTextVisible) {
      document.documentElement.dataset.adsBlocked = "true";
      setAdRequestsPaused(true);
      cleanupInjectedAds();
      const observer = new MutationObserver(() => {
        cleanupInjectedAds();
      });
      observer.observe(document.body, { childList: true, subtree: true });
      const stopStyleWatch = observeLayoutOffsets();
      return () => {
        observer.disconnect();
        stopStyleWatch();
      };
    }

    // Never pause or delete ads on allowed routes while waiting for auth/settings,
    // but still block Anchor Ads from shifting html/body padding or margin.
    if (!ready) {
      document.documentElement.dataset.adsBlocked = "false";
      setAdRequestsPaused(false);
      resetAdInjectedLayoutOffsets();
      return observeLayoutOffsets();
    }

    if (!canShowAds) {
      document.documentElement.dataset.adsBlocked = "true";
      setAdRequestsPaused(true);
      cleanupInjectedAds();
      const observer = new MutationObserver(() => {
        cleanupInjectedAds();
      });
      observer.observe(document.body, { childList: true, subtree: true });
      const stopStyleWatch = observeLayoutOffsets();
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
      return observeLayoutOffsets();
    }

    document.documentElement.dataset.adsBlocked = "false";
    setAdRequestsPaused(false);
    resetAdInjectedLayoutOffsets();
    void ensureAdSenseScript();
    return observeLayoutOffsets();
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
  | "tools-display";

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
};

interface GoogleAdUnitProps {
  placement: AdPlacementId;
  format: "in-article" | "display";
  slotId: string;
  pathname: string;
  className?: string;
}

/**
 * Core SPA-safe manual AdSense unit.
 * - Remounts cleanly per route via React key (no stale units or stacking across SPA navigation).
 * - Reserves responsive min-height to prevent Cumulative Layout Shift (CLS) while loading.
 * - Collapses cleanly without leaving an empty box if AdSense marks data-ad-status="unfilled".
 * - Executes `(window.adsbygoogle = window.adsbygoogle || []).push({})` strictly ONCE per unit.
 */
function GoogleAdUnit({
  placement,
  format,
  slotId,
  pathname,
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

    const statusObserver = new MutationObserver(() => {
      if (insEl.getAttribute("data-ad-status") === "unfilled") {
        setUnfilled(true);
      } else if (insEl.getAttribute("data-ad-status") === "filled") {
        setUnfilled(false);
      }
    });
    statusObserver.observe(insEl, {
      attributes: true,
      attributeFilter: ["data-ad-status"],
    });

    const triggerPush = async (): Promise<boolean> => {
      if (cancelled || pushed) return pushed;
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

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io?.disconnect();
            schedulePush();
          }
        },
        { rootMargin: "300px 0px" }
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
    };
  }, [pathname, placement, slotId]);

  const isPreview = isPreviewHostname();
  const label = language === "de" ? "Anzeige" : "Advertisement";
  const minHeightClass = unfilled
    ? "min-h-0 h-0 hidden"
    : format === "in-article"
      ? "min-h-[200px]"
      : "min-h-[250px]";

  return (
    <aside
      ref={containerRef}
      data-ad-placement={placement}
      data-ad-slot={slotId}
      aria-label={label}
      className={
        unfilled
          ? "hidden"
          : `w-full max-w-full overflow-hidden rounded-xl border border-border/50 bg-muted/15 px-2 py-2.5 text-center ${className}`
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
              minHeight: "200px",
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
              minHeight: "250px",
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
 * Placement: Blog / News List unit (3974125638) placed between cards, never above first card.
 */
export function BlogListGoogleAd() {
  const pathname = usePathname() || "/blog";
  const { ready, canShowAds, slots, noAdRoutes } = useAdEligibility();
  const slotId = slots.blogList;

  if (!ready || !canShowAds || !slotId || !isAllowedAdSensePath(pathname, noAdRoutes)) {
    return null;
  }

  return (
    <div className="my-8 col-span-full">
      <GoogleAdUnit
        key={`blog-list:${pathname}:${slotId}`}
        placement="blog-list"
        format="display"
        slotId={slotId}
        pathname={pathname}
      />
    </div>
  );
}

/**
 * Placement: Blog / News In-Article unit (5016432928) after opening paragraphs.
 */
export function BlogInArticleGoogleAd() {
  const pathname = usePathname() || "";
  const { ready, canShowAds, slots, noAdRoutes } = useAdEligibility();
  const slotId = slots.blogInArticle;

  if (!ready || !canShowAds || !slotId || !isAllowedAdSensePath(pathname, noAdRoutes)) {
    return null;
  }

  return (
    <GoogleAdUnit
      key={`blog-in-article:${pathname}:${slotId}`}
      placement="blog-in-article"
      format="in-article"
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
 * Placement: Area-specific responsive Display AdSense unit below main content
 * for all eligible feature pages using the central Route → Slot map:
 *   Prayer → 3967697253 | Qibla → 3156556340 | Zakat → 2087017259 | Khutbah → 9530393009
 *   Quotes → 5614510363 | Community → 7997819485 | Tools → 7147772242 | Content → 6932149821
 * Automatically skips / (HomeGoogleAd), /blog (BlogListGoogleAd), /blog/[slug]
 * (BlogInArticleGoogleAd + BlogEndGoogleAd), and ALL denylisted routes (Quran,
 * Mushaf, Verse, Hisnul Muslim, Hadith, Auth, Diary, Donations, Admin, Legal).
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
    <div className="container mx-auto px-3 pt-4 pb-8 sm:px-4 max-w-4xl">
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
