"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAuthState } from "react-firebase-hooks/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { isAdmin } from "@/lib/admin";
import { getUserSubscription } from "@/lib/user-usage";

const ADSENSE_CLIENT_ID = "ca-pub-5395834416812530";
const ADSENSE_SCRIPT_ID = "nejat-adsense-script";

/**
 * Explicit allowlist of substantive, publisher-authored editorial & educational pages.
 * Google AdSense strictly prohibits ads on screens without publisher content:
 * auth, admin, dashboards, alerts, navigation-only, forms, checkout, legal, offline,
 * error pages, and thin interactive-only utility screens are strictly excluded.
 */
const ADSENSE_ALLOWED_EXACT_PATHS = new Set<string>([
  "/",
  "/blog",
  "/quran",
  "/quran/30juz",
  "/hadith",
  "/hadith-of-the-day",
  "/verse-of-the-day",
  "/khutbah-of-the-week",
  "/prophet-post-of-the-day",
  "/prophets",
  "/sahaba",
  "/asma-ul-husna",
  "/hisnul-muslim",
  "/islam-meaning",
  "/arkan-al-islam",
  "/arkan-al-iman",
  "/akhlaq",
  "/namaz",
  "/types-of-salah",
  "/prayer-on-time",
  "/wudu",
  "/ghusul",
  "/jummah",
  "/janazah",
  "/ramadan-fasting",
  "/hajj-umrah",
  "/nikah",
  "/food-rules",
  "/finances",
  "/hereafter",
  "/holy-places",
  "/civilization",
  "/islamic-dynasties",
  "/islamic-education",
  "/islamic-fashion",
  "/islamic-miracles",
  "/islamic-months",
  "/islamic-quotes",
  "/islamic-stories",
  "/ladies-special",
  "/prophetic-medicine",
  "/quran-miracles",
  "/rays-of-islam",
  "/reverts-corner",
  "/travel-etiquette",
  "/dreams-in-islam",
  "/arabic-basics",
  "/arabic-numbers",
  "/dhikr",
  "/dua",
  "/azan",
]);

function isAllowedAdSensePath(pathname: string | null): boolean {
  if (!pathname) return false;
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (ADSENSE_ALLOWED_EXACT_PATHS.has(normalized)) return true;
  // Curated blog articles: /blog/<slug>
  if (normalized.startsWith("/blog/") && normalized.split("/").length === 3) {
    return true;
  }
  return false;
}

function cleanupInjectedAds() {
  if (typeof document === "undefined") return;
  document
    .querySelectorAll(".google-auto-placed, ins.adsbygoogle, [data-ad-status]")
    .forEach((node) => node.remove());
}

export function AdSenseLoader() {
  const pathname = usePathname();
  const [user, authLoading] = useAuthState(auth);

  useEffect(() => {
    if (typeof window === "undefined" || authLoading) return;

    const allowedRoute = isAllowedAdSensePath(pathname);
    if (!allowedRoute) {
      cleanupInjectedAds();
      const observer = new MutationObserver(() => {
        cleanupInjectedAds();
      });
      observer.observe(document.body, { childList: true, subtree: true });
      return () => observer.disconnect();
    }

    let cancelled = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const maybeLoadAdSense = async () => {
      try {
        // 1. Respect global ads toggle from siteSettings
        const settingsSnap = await getDoc(doc(db, "config", "siteSettings"));
        if (cancelled) return;
        if (settingsSnap.exists() && settingsSnap.data()?.adsEnabled === false) {
          cleanupInjectedAds();
          return;
        }

        // 2. Never serve ads to Admins or Pro/Patron subscribers
        if (user) {
          const [userIsAdmin, subscription] = await Promise.all([
            isAdmin(user.uid),
            getUserSubscription(user.uid),
          ]);
          if (cancelled) return;
          if (
            userIsAdmin ||
            (subscription?.status === "active" &&
              (subscription.planId === "pro" || subscription.planId === "patron"))
          ) {
            cleanupInjectedAds();
            return;
          }
        }
      } catch {
        // Continue to publisher content check even if Firestore check fails transiently
      }

      // 3. Skip external AdSense script injection on local/preview hostnames (e.g. localhost, *.run.app)
      const hostname = window.location.hostname.toLowerCase();
      const isPreviewHost =
        hostname === "localhost" ||
        hostname === "127.0.0.1" ||
        hostname.endsWith(".run.app") ||
        hostname.endsWith(".local");
      if (isPreviewHost) {
        cleanupInjectedAds();
        return;
      }

      // 4. Verify substantial rendered publisher text before loading AdSense
      timerId = setTimeout(() => {
        if (cancelled) return;
        const mainEl = document.querySelector("main");
        const visibleText = (mainEl?.innerText || "").replace(/\s+/g, " ").trim();
        const isNotFound =
          mainEl?.getAttribute("data-page-type") === "not-found" ||
          Boolean(mainEl?.querySelector('[data-page-type="not-found"]'));

        if (isNotFound || visibleText.length < 500) {
          cleanupInjectedAds();
          return;
        }

        if (!document.getElementById(ADSENSE_SCRIPT_ID)) {
          const script = document.createElement("script");
          script.id = ADSENSE_SCRIPT_ID;
          script.async = true;
          script.crossOrigin = "anonymous";
          script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`;
          script.onerror = () => {
            script.remove();
          };
          document.head.appendChild(script);
        }
      }, 600);
    };

    void maybeLoadAdSense();

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [pathname, user, authLoading]);

  return null;
}
