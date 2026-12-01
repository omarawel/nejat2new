"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuthState } from "react-firebase-hooks/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { isAdmin } from "@/lib/admin";
import { getUserSubscription } from "@/lib/user-usage";
import { allTools } from "@/lib/tools";

const ADSENSE_CLIENT_ID =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() || "ca-pub-5395834416812530";
const ENV_ADSENSE_SLOT_ID = process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID?.trim() || "";
const ADSENSE_SCRIPT_ID = "nejat-adsense-script";

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

/**
 * All 66 feature routes from src/lib/tools.ts plus additional content/tool pages.
 * Non-content utility routes (auth, admin, checkout, profile, offline) remain excluded.
 */
const EXTRA_ALLOWED_PATHS = [
  "/",
  "/blog",
  "/quran/30juz",
  "/compass",
  "/qibla",
  "/hijri-calendar",
  "/islamic-art",
  "/islamic-library",
  "/islamic-miracles",
  "/ladies-special",
  "/learning-path",
  "/missed-fasts",
  "/mosque-finder",
  "/dreams-in-islam",
];

const ALL_FEATURE_PREFIXES = Array.from(
  new Set([
    ...allTools.map((tool) => tool.href.replace(/\/+$/, "")),
    ...EXTRA_ALLOWED_PATHS.filter((p) => p !== "/"),
  ])
);

const ADSENSE_ALLOWED_EXACT_PATHS = new Set<string>(["/", ...ALL_FEATURE_PREFIXES]);

function normalizePath(pathname: string | null): string {
  if (!pathname) return "";
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

export function isAllowedAdSensePath(pathname: string | null): boolean {
  const normalized = normalizePath(pathname);
  if (!normalized) return false;
  if (ADSENSE_ALLOWED_EXACT_PATHS.has(normalized)) return true;

  // Allow sub-routes under any of the 66 features or /blog (e.g. /blog/<slug>, /quran/<id>, /hadith/<book>)
  return ALL_FEATURE_PREFIXES.some((prefix) => normalized.startsWith(`${prefix}/`));
}

export function isFeatureAdPath(pathname: string | null): boolean {
  const normalized = normalizePath(pathname);
  if (!normalized || normalized === "/") return false;
  return isAllowedAdSensePath(normalized);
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
    .querySelectorAll(".google-auto-placed, ins.adsbygoogle, [data-ad-status]")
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
    if (typeof window === "undefined" || !ready) return;

    const allowedRoute = isAllowedAdSensePath(pathname);
    if (!allowedRoute || !canShowAds || isPreviewHostname()) {
      cleanupInjectedAds();
      const observer = new MutationObserver(() => {
        cleanupInjectedAds();
      });
      observer.observe(document.body, { childList: true, subtree: true });
      return () => observer.disconnect();
    }

    let cancelled = false;
    const timerId = setTimeout(() => {
      if (cancelled) return;
      const mainEl = document.querySelector("main");
      const isNotFound =
        mainEl?.getAttribute("data-page-type") === "not-found" ||
        Boolean(mainEl?.querySelector('[data-page-type="not-found"]'));

      if (isNotFound) {
        cleanupInjectedAds();
        return;
      }

      void ensureAdSenseScript();
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timerId);
    };
  }, [pathname, ready, canShowAds]);

  return null;
}

/**
 * Renders a responsive Google AdSense display unit at the bottom of all 66 feature pages
 * whenever an AdSense Display Slot ID is configured (via Admin Settings or NEXT_PUBLIC_ADSENSE_SLOT_ID).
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
    isFeatureAdPath(pathname) &&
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
