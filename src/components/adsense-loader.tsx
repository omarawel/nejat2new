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
  isAllowedAdSensePath,
  isExcludedAdSensePath,
  normalizeAdPath,
} from "@/lib/adsense-policy";

// Dedicated per-placement AdSense Slot IDs (configured via Admin Settings or env vars).
// Fallback chain keeps legacy NEXT_PUBLIC_ADSENSE_BLOG_SLOT_ID / NEXT_PUBLIC_ADSENSE_SLOT_ID working.
const ENV_SLOTS = {
  display: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID?.trim() || "",
  blog: process.env.NEXT_PUBLIC_ADSENSE_BLOG_SLOT_ID?.trim() || "",
  blogInArticle: process.env.NEXT_PUBLIC_ADSENSE_BLOG_IN_ARTICLE_SLOT_ID?.trim() || "",
  blogEnd: process.env.NEXT_PUBLIC_ADSENSE_BLOG_END_SLOT_ID?.trim() || "",
  content: process.env.NEXT_PUBLIC_ADSENSE_CONTENT_SLOT_ID?.trim() || "",
  home: process.env.NEXT_PUBLIC_ADSENSE_HOME_SLOT_ID?.trim() || "",
};

const VALID_SLOT_REGEX = /^\d{6,20}$/;

function pickValidSlot(...candidates: Array<string | undefined | null>): string {
  for (const raw of candidates) {
    const trimmed = typeof raw === "string" ? raw.trim() : "";
    if (VALID_SLOT_REGEX.test(trimmed)) return trimmed;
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

export function isBlogArticlePath(pathname: string | null): boolean {
  if (!pathname) return false;
  return /^\/blog\/[^/]+\/?$/.test(pathname);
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

function cleanupInjectedAds() {
  if (typeof document === "undefined") return;
  // Never remove Google's GDPR CMP elements (.fc-consent-root / fundingchoicesmessages)
  document
    .querySelectorAll(
      [
        ".google-auto-placed",
        "ins.adsbygoogle",
        ".adsbygoogle-noablate",
        "[data-ad-status]",
        "[data-google-query-id]",
        'iframe[id^="aswift_"]',
        'iframe[id^="google_ads_iframe"]',
        'iframe[src*="googlesyndication.com"]',
        'iframe[src*="doubleclick.net"]',
      ].join(",")
    )
    .forEach((node) => node.remove());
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
  blogInArticleSlotId: string;
  blogEndSlotId: string;
  contentSlotId: string;
  homeSlotId: string;
}

const INITIAL_SITE_AD_SETTINGS: SiteAdSettingsState = {
  adsEnabled: null,
  slotId: "",
  blogSlotId: "",
  blogInArticleSlotId: "",
  blogEndSlotId: "",
  contentSlotId: "",
  homeSlotId: "",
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
          sharedSettings = {
            adsEnabled: d?.adsEnabled !== false,
            slotId: str(d?.adsenseSlotId),
            blogSlotId: str(d?.adsenseBlogSlotId),
            blogInArticleSlotId: str(d?.adsenseBlogInArticleSlotId),
            blogEndSlotId: str(d?.adsenseBlogEndSlotId),
            contentSlotId: str(d?.adsenseContentSlotId),
            homeSlotId: str(d?.adsenseHomeSlotId),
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

function useAdEligibility() {
  const [user, authLoading] = useAuthState(auth);
  const [settings, setSettings] = useState<SiteAdSettingsState>(sharedSettings);
  const [userIsAdFree, setUserIsAdFree] = useState<boolean | null>(null);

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
  const canShowAds = ready && settings.adsEnabled === true && userIsAdFree === false;

  const slots = {
    // 1. Blog In-Article (after first paragraphs)
    blogInArticle: pickValidSlot(
      settings.blogInArticleSlotId,
      ENV_SLOTS.blogInArticle,
      settings.blogSlotId,
      ENV_SLOTS.blog,
      settings.slotId,
      ENV_SLOTS.display
    ),
    // 2. Blog End-of-Article (before Related/Footer)
    blogEnd: pickValidSlot(
      settings.blogEndSlotId,
      ENV_SLOTS.blogEnd,
      settings.blogSlotId,
      ENV_SLOTS.blog,
      settings.slotId,
      ENV_SLOTS.display
    ),
    // 3. Content Pages Display (/khutbah-of-the-week, Hadith/Verse/Quote, /blog, etc.)
    content: pickValidSlot(
      settings.contentSlotId,
      ENV_SLOTS.content,
      settings.slotId,
      ENV_SLOTS.display
    ),
    // 4. Homepage Display (below first content block, never in Hero)
    home: pickValidSlot(
      settings.homeSlotId,
      ENV_SLOTS.home,
      settings.slotId,
      ENV_SLOTS.display
    ),
  };

  return { ready, canShowAds, slots };
}

/**
 * Global AdSense route manager mounted once in RootLayout.
 * - Unpauses ad requests immediately on eligible routes (including after SPA return from /quran).
 * - Pauses & strips ads on excluded routes (/quran, /quran/*, /admin, /login, etc.)
 *   without touching Google's Funding Choices GDPR CMP.
 */
export function AdSenseLoader() {
  const pathname = usePathname();
  const { ready, canShowAds } = useAdEligibility();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const allowedRoute = isAllowedAdSensePath(pathname);

    // Immediately lock down /quran and other excluded routes on client-side navigation
    if (!allowedRoute) {
      document.documentElement.dataset.adsBlocked = "true";
      setAdRequestsPaused(true);
      cleanupInjectedAds();
      const observer = new MutationObserver(() => {
        cleanupInjectedAds();
      });
      observer.observe(document.body, { childList: true, subtree: true });
      return () => observer.disconnect();
    }

    // Never pause or delete ads on allowed routes while waiting for auth/settings
    if (!ready) {
      document.documentElement.dataset.adsBlocked = "false";
      setAdRequestsPaused(false);
      return;
    }

    if (!canShowAds) {
      document.documentElement.dataset.adsBlocked = "true";
      setAdRequestsPaused(true);
      cleanupInjectedAds();
      const observer = new MutationObserver(() => {
        cleanupInjectedAds();
      });
      observer.observe(document.body, { childList: true, subtree: true });
      return () => observer.disconnect();
    }

    const mainEl = document.querySelector("main");
    const isNotFound =
      mainEl?.getAttribute("data-page-type") === "not-found" ||
      Boolean(mainEl?.querySelector('[data-page-type="not-found"]'));

    if (isNotFound) {
      document.documentElement.dataset.adsBlocked = "true";
      setAdRequestsPaused(true);
      cleanupInjectedAds();
      return;
    }

    document.documentElement.dataset.adsBlocked = "false";
    setAdRequestsPaused(false);
    void ensureAdSenseScript();
  }, [pathname, ready, canShowAds]);

  return null;
}

export type AdPlacementId =
  | "blog-in-article"
  | "blog-end"
  | "content-display"
  | "homepage-display";

interface GoogleAdUnitProps {
  /** Internal placement identifier for tracking & maintenance */
  placement: AdPlacementId;
  /** AdSense format: fluid in-article or responsive display */
  format: "in-article" | "display";
  /** Valid numeric AdSense data-ad-slot ID */
  slotId: string;
  /** Current normalized route pathname (forces clean unmount/remount on SPA navigation) */
  pathname: string;
  /** Optional wrapper classes */
  className?: string;
}

/**
 * Core SPA-safe manual AdSense unit.
 * - Remounts cleanly per route via React key (no stale units or stacking across SPA navigation).
 * - Reserves responsive min-height to prevent Cumulative Layout Shift (CLS) and never overflows mobile.
 * - Uses IntersectionObserver + non-zero width check so `(window.adsbygoogle = window.adsbygoogle || []).push({})`
 *   executes strictly ONCE per rendered unit and only when the slot is visible in the DOM.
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

  useEffect(() => {
    const containerEl = containerRef.current;
    const insEl = insRef.current;
    if (!containerEl || !insEl || !slotId) return;

    let cancelled = false;
    let pushed = false;

    const triggerPush = async (): Promise<boolean> => {
      if (cancelled || pushed) return pushed;
      if (
        insEl.dataset.nejatPushed === "1" ||
        insEl.getAttribute("data-adsbygoogle-status")
      ) {
        pushed = true;
        return true;
      }
      // Wait until the slot has a measurable width in the DOM (prevents availableWidth=0 error)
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

    if (typeof IntersectionObserver !== "undefined") {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            observer.disconnect();
            schedulePush();
          }
        },
        { rootMargin: "300px 0px" }
      );
      observer.observe(containerEl);
      return () => {
        cancelled = true;
        observer.disconnect();
        resizeObserver?.disconnect();
        if (retryTimer) clearTimeout(retryTimer);
      };
    }

    retryTimer = setTimeout(schedulePush, 50);
    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [pathname, placement, slotId]);

  const isPreview = isPreviewHostname();
  const label = language === "de" ? "Anzeige" : "Advertisement";
  const minHeightClass =
    format === "in-article" ? "min-h-[200px]" : "min-h-[250px]";

  return (
    <aside
      ref={containerRef}
      data-ad-placement={placement}
      data-ad-slot={slotId}
      aria-label={label}
      className={`w-full max-w-full overflow-hidden rounded-xl border border-border/50 bg-muted/15 px-2 py-2.5 text-center ${className}`}
    >
      <div className="mb-1.5 text-[10px] uppercase tracking-wider text-muted-foreground/60 select-none">
        {label}
      </div>
      <div className={`w-full max-w-full overflow-hidden ${minHeightClass}`}>
        {format === "in-article" ? (
          /* AdSense Placement: blog-in-article (responsive fluid in-article) */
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
          /* AdSense Placement: responsive display unit (CLS-reserved min-height) */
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
 * Placement 1: Blog / Journal In-Article AdSense unit (after the first paragraphs).
 */
export function BlogInArticleGoogleAd() {
  const pathname = usePathname() || "";
  const { ready, canShowAds, slots } = useAdEligibility();
  const slotId = slots.blogInArticle;

  if (!ready || !canShowAds || !slotId || !isAllowedAdSensePath(pathname)) {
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
 * Placement 2: Blog / Journal End-of-Article AdSense unit (before Related/Footer).
 */
export function BlogEndGoogleAd() {
  const pathname = usePathname() || "";
  const { ready, canShowAds, slots } = useAdEligibility();
  const slotId = slots.blogEnd;

  if (!ready || !canShowAds || !slotId || !isAllowedAdSensePath(pathname)) {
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
 * Placement 3: Homepage Display AdSense unit (at most 1× below the first content block, never in Hero).
 */
export function HomeGoogleAd() {
  const pathname = usePathname() || "/";
  const { ready, canShowAds, slots } = useAdEligibility();
  const slotId = slots.home;

  if (!ready || !canShowAds || !slotId || !isHomePath(pathname)) {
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
 * Placement 4: Responsive Display AdSense unit below main content on all eligible
 * content pages (/khutbah-of-the-week, /hadith-of-the-day, /verse-of-the-day,
 * /islamic-quotes, /prophet-post-of-the-day, /blog, /hadith, /prayer-times, etc.).
 * Automatically skips / (covered by HomeGoogleAd), /blog/[slug] (covered by
 * BlogInArticleGoogleAd + BlogEndGoogleAd), and all excluded routes (/quran, /quran/*, etc.).
 */
export function FeatureGoogleAd() {
  const pathname = usePathname() || "";
  const { ready, canShowAds, slots } = useAdEligibility();
  const slotId = slots.content;

  const [isNotFoundPage, setIsNotFoundPage] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const mainEl = document.querySelector("main");
    const notFound =
      mainEl?.getAttribute("data-page-type") === "not-found" ||
      Boolean(mainEl?.querySelector('[data-page-type="not-found"]'));
    setIsNotFoundPage(notFound);
  }, [pathname]);

  if (
    !ready ||
    !canShowAds ||
    !slotId ||
    isNotFoundPage ||
    !isAllowedAdSensePath(pathname) ||
    isBlogArticlePath(pathname) ||
    isHomePath(pathname)
  ) {
    return null;
  }

  return (
    <div className="container mx-auto px-3 pt-4 pb-8 sm:px-4 max-w-4xl">
      <GoogleAdUnit
        key={`content-display:${pathname}:${slotId}`}
        placement="content-display"
        format="display"
        slotId={slotId}
        pathname={pathname}
      />
    </div>
  );
}
