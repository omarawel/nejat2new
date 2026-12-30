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
  isAllowedAdSensePath,
  isExcludedAdSensePath,
} from "@/lib/adsense-policy";

const ENV_ADSENSE_SLOT_ID = process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID?.trim() || "";

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

export { isAllowedAdSensePath, isExcludedAdSensePath };

export function isFeatureAdPath(pathname: string | null): boolean {
  return isAllowedAdSensePath(pathname);
}

function isPreviewHostname(): boolean {
  if (typeof window === "undefined") return true;
  const hostname = window.location.hostname.toLowerCase();
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.endsWith(".run.app") ||
    hostname.endsWith(".local")
  );
}

function cleanupInjectedAds() {
  if (typeof document === "undefined") return;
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

    const existing = document.getElementById(ADSENSE_SCRIPT_ID) as HTMLScriptElement | null;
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
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`;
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
  const [userIsAdFree, setUserIsAdFree] = useState<boolean | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "config", "siteSettings"),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setAdsEnabled(data?.adsEnabled !== false);
          setFirestoreSlotId(
            typeof data?.adsenseSlotId === "string" ? data.adsenseSlotId.trim() : ""
          );
        } else {
          setAdsEnabled(true);
          setFirestoreSlotId("");
        }
      },
      () => {
        setAdsEnabled(true);
        setFirestoreSlotId("");
      }
    );
    return () => unsub();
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

  return { ready, canShowAds, slotId };
}

export function AdSenseLoader() {
  const pathname = usePathname();
  const { ready, canShowAds } = useAdEligibility();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const allowedRoute = isAllowedAdSensePath(pathname);
    const preview = isPreviewHostname();

    // Immediately lock down /quran and other excluded routes on client-side navigation
    if (!allowedRoute || preview) {
      document.documentElement.dataset.adsBlocked = "true";
      cleanupInjectedAds();
      const observer = new MutationObserver(() => {
        cleanupInjectedAds();
      });
      observer.observe(document.body, { childList: true, subtree: true });
      return () => observer.disconnect();
    }

    if (!ready) return;

    if (!canShowAds) {
      document.documentElement.dataset.adsBlocked = "true";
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
      cleanupInjectedAds();
      return;
    }

    document.documentElement.dataset.adsBlocked = "false";
    void ensureAdSenseScript();
  }, [pathname, ready, canShowAds]);

  return null;
}

/**
 * Renders a responsive Google AdSense display unit at the bottom of every non-excluded
 * page (all 65+ features, Azan, Tasbih, Blog, Homepage, etc. — strictly excluded on /quran)
 * whenever an AdSense Display Slot ID is configured via Admin Settings or NEXT_PUBLIC_ADSENSE_SLOT_ID.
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
    !isPreviewHostname();

  useEffect(() => {
    if (!shouldRender || !pathname) return;
    const renderKey = `${pathname}:${slotId}`;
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

  return (
    <div
      key={`${pathname}-${slotId}`}
      className="container mx-auto px-4 pb-8 pt-2 max-w-4xl"
      aria-label="Google Ad"
    >
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
