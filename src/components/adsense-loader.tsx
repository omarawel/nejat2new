"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuthState } from "react-firebase-hooks/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { isAdmin } from "@/lib/admin";
import { getUserSubscription } from "@/lib/user-usage";
import {
  ADSENSE_CLIENT_ID,
  ADSENSE_SCRIPT_ID,
  ADSENSE_SCRIPT_SRC,
  isAllowedAdSensePath,
  isExcludedAdSensePath,
} from "@/lib/adsense-policy";

const ENV_ADSENSE_SLOT_ID = process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID?.trim() || "";
const ENV_ADSENSE_BLOG_SLOT_ID = process.env.NEXT_PUBLIC_ADSENSE_BLOG_SLOT_ID?.trim() || "";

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
      if (existing.dataset.loaded === "true" || typeof window.adsbygoogle !== "undefined") {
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

function useAdEligibility() {
  const [user, authLoading] = useAuthState(auth);
  const [adsEnabled, setAdsEnabled] = useState<boolean | null>(null);
  const [firestoreSlotId, setFirestoreSlotId] = useState<string>("");
  const [firestoreBlogSlotId, setFirestoreBlogSlotId] = useState<string>("");
  const [userIsAdFree, setUserIsAdFree] = useState<boolean | null>(null);

  useEffect(() => {
    let settled = false;
    // Safety fallback so slow Firestore networks never block ad rendering indefinitely
    const fallbackTimer = setTimeout(() => {
      if (!settled) {
        setAdsEnabled((prev) => (prev === null ? true : prev));
      }
    }, 2500);

    const unsub = onSnapshot(
      doc(db, "config", "siteSettings"),
      (snap) => {
        settled = true;
        clearTimeout(fallbackTimer);
        if (snap.exists()) {
          const data = snap.data();
          setAdsEnabled(data?.adsEnabled !== false);
          setFirestoreSlotId(
            typeof data?.adsenseSlotId === "string" ? data.adsenseSlotId.trim() : ""
          );
          setFirestoreBlogSlotId(
            typeof data?.adsenseBlogSlotId === "string" ? data.adsenseBlogSlotId.trim() : ""
          );
        } else {
          setAdsEnabled(true);
          setFirestoreSlotId("");
          setFirestoreBlogSlotId("");
        }
      },
      () => {
        settled = true;
        clearTimeout(fallbackTimer);
        setAdsEnabled(true);
        setFirestoreSlotId("");
        setFirestoreBlogSlotId("");
      }
    );
    return () => {
      clearTimeout(fallbackTimer);
      unsub();
    };
  }, []);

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

  const ready = !authLoading && adsEnabled !== null && userIsAdFree !== null;
  const canShowAds = ready && adsEnabled === true && userIsAdFree === false;
  const slotId = firestoreSlotId || ENV_ADSENSE_SLOT_ID;
  const blogSlotId = firestoreBlogSlotId || ENV_ADSENSE_BLOG_SLOT_ID;

  return { ready, canShowAds, slotId, blogSlotId };
}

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

/**
 * Manual In-Article / Display Google AdSense unit embedded directly inside blog articles
 * (/blog/[slug]). Uses a dedicated In-Article slot (adsenseBlogSlotId / NEXT_PUBLIC_ADSENSE_BLOG_SLOT_ID)
 * when configured, or falls back to the Display slot (adsenseSlotId / NEXT_PUBLIC_ADSENSE_SLOT_ID).
 */
export function BlogArticleGoogleAd() {
  const pathname = usePathname();
  const { ready, canShowAds, slotId, blogSlotId } = useAdEligibility();
  const pushedKeyRef = useRef<string | null>(null);

  const isValidBlogSlot = /^\d{6,20}$/.test(blogSlotId);
  const isValidDisplaySlot = /^\d{6,20}$/.test(slotId);
  const activeSlotId = isValidBlogSlot ? blogSlotId : isValidDisplaySlot ? slotId : "";
  const isInArticle = isValidBlogSlot;

  const shouldRender =
    ready &&
    canShowAds &&
    Boolean(activeSlotId) &&
    isAllowedAdSensePath(pathname);

  useEffect(() => {
    if (!shouldRender || !pathname || !activeSlotId) return;
    const renderKey = `blog:${pathname}:${activeSlotId}`;
    if (pushedKeyRef.current === renderKey) return;

    let cancelled = false;
    const pushAd = async () => {
      const loaded = await ensureAdSenseScript();
      if (cancelled || !loaded) return;
      try {
        pushedKeyRef.current = renderKey;
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // AdSense ignores duplicate pushes on fast route transitions
      }
    };

    void pushAd();
    return () => {
      cancelled = true;
    };
  }, [shouldRender, pathname, activeSlotId]);

  if (!shouldRender) return null;

  const isPreview = isPreviewHostname();

  return (
    <aside
      key={`blog-ad-${pathname}-${activeSlotId}`}
      className="my-8 overflow-hidden rounded-lg border border-border/50 bg-muted/20 p-2 text-center"
      aria-label="Advertisement"
    >
      {isInArticle ? (
        <ins
          className="adsbygoogle"
          style={{ display: "block", textAlign: "center" }}
          data-ad-layout="in-article"
          data-ad-format="fluid"
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={activeSlotId}
          {...(isPreview ? { "data-adtest": "on" } : {})}
        />
      ) : (
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={activeSlotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
          {...(isPreview ? { "data-adtest": "on" } : {})}
        />
      )}
    </aside>
  );
}

/**
 * Renders a responsive Google AdSense display unit at the bottom of every non-excluded
 * feature page (Azan, Tasbih, Prayer Times, Hadith, Dhikr, Homepage, etc. — strictly excluded on /quran)
 * whenever an AdSense Display Slot ID is configured via Admin Settings or NEXT_PUBLIC_ADSENSE_SLOT_ID.
 * Skips /blog/[slug] because BlogArticleGoogleAd already places a dedicated manual unit inside articles.
 */
export function FeatureGoogleAd() {
  const pathname = usePathname();
  const { ready, canShowAds, slotId } = useAdEligibility();
  const pushedKeyRef = useRef<string | null>(null);

  const isValidSlot = /^\d{6,20}$/.test(slotId);
  const shouldRender =
    ready &&
    canShowAds &&
    isValidSlot &&
    isAllowedAdSensePath(pathname) &&
    !isBlogArticlePath(pathname);

  useEffect(() => {
    if (!shouldRender || !pathname) return;
    const renderKey = `feature:${pathname}:${slotId}`;
    if (pushedKeyRef.current === renderKey) return;

    let cancelled = false;
    const pushAd = async () => {
      const loaded = await ensureAdSenseScript();
      if (cancelled || !loaded) return;
      try {
        pushedKeyRef.current = renderKey;
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // AdSense ignores duplicate pushes on fast route transitions
      }
    };

    void pushAd();
    return () => {
      cancelled = true;
    };
  }, [shouldRender, pathname, slotId]);

  if (!shouldRender) return null;

  const isPreview = isPreviewHostname();

  return (
    <div
      key={`${pathname}-${slotId}`}
      className="container mx-auto px-4 pb-8 pt-2 max-w-4xl"
      aria-label="Advertisement"
    >
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
        {...(isPreview ? { "data-adtest": "on" } : {})}
      />
    </div>
  );
}
