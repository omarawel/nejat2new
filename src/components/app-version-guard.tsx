"use client";

import { useEffect } from "react";

const CLIENT_BUILD_ID = process.env.NEXT_PUBLIC_APP_BUILD_ID || "dev";
const PUSH_META_CACHE = "nejat-push-meta-v1";
const RELOADED_VERSION_KEY = "nejat_reloaded_build_version";
const CHUNK_RELOAD_TS_KEY = "nejat_chunk_reload_ts";
const VERSION_CHECK_INTERVAL_MS = 5 * 60 * 1000;
const MIN_CHECK_GAP_MS = 15 * 1000;

async function clearNonPushCaches(): Promise<void> {
  if (typeof window === "undefined" || !("caches" in window)) return;
  try {
    const names = await window.caches.keys();
    await Promise.all(
      names
        .filter((name) => name !== PUSH_META_CACHE)
        .map((name) => window.caches.delete(name))
    );
  } catch {
    // ignore storage restrictions
  }
}

function isChunkLoadFailure(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("chunkloaderror") ||
    lower.includes("loading chunk") ||
    lower.includes("failed to fetch dynamically imported module") ||
    lower.includes("importing a module script failed") ||
    lower.includes("error loading dynamically imported module")
  );
}

/**
 * Silent, zero-loop version & Service Worker manager.
 * Guarantees returning users (after minutes, days, or months) always receive
 * the latest deployed build immediately without requiring a manual refresh.
 */
export function AppVersionGuard() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    let disposed = false;
    let reloadTriggered = false;
    let lastCheckAt = 0;
    let swRegistration: ServiceWorkerRegistration | null = null;

    const triggerCleanReload = async (reasonKey?: string) => {
      if (reloadTriggered || disposed) return;
      reloadTriggered = true;

      if (reasonKey) {
        try {
          window.sessionStorage.setItem(RELOADED_VERSION_KEY, reasonKey);
        } catch {
          // ignore sessionStorage failures
        }
      }

      await clearNonPushCaches();
      window.location.reload();
    };

    const checkServerVersion = async (force = false) => {
      if (disposed || reloadTriggered) return;
      if (!navigator.onLine) return;

      const now = Date.now();
      if (!force && now - lastCheckAt < MIN_CHECK_GAP_MS) return;
      lastCheckAt = now;

      // Also ask the Service Worker to check for an updated /sw.js right away
      if (swRegistration) {
        swRegistration.update().catch(() => {});
      }

      // Skip auto-reload checks in local dev mode
      if (CLIENT_BUILD_ID === "dev") return;

      try {
        const res = await fetch(`/api/app-version?t=${now}`, {
          method: "GET",
          cache: "no-store",
          headers: {
            "Cache-Control": "no-cache",
          },
        });
        if (!res.ok) return;
        const data = (await res.json()) as { version?: string };
        const serverVersion =
          typeof data?.version === "string" ? data.version.trim() : "";

        if (
          !serverVersion ||
          serverVersion === "dev" ||
          serverVersion === CLIENT_BUILD_ID
        ) {
          return;
        }

        // Guard against any reload loop: reload at most once per server build ID
        try {
          const alreadyReloaded =
            window.sessionStorage.getItem(RELOADED_VERSION_KEY);
          if (alreadyReloaded === serverVersion) {
            return;
          }
        } catch {
          // ignore sessionStorage failures
        }

        await triggerCleanReload(serverVersion);
      } catch {
        // Offline or transient network error — will re-check on next focus/online
      }
    };

    // 1. Register Service Worker with updateViaCache: 'none' so /sw.js is never stale
    let hadPreviousController = false;
    const handleControllerChange = () => {
      if (!hadPreviousController || CLIENT_BUILD_ID === "dev") {
        hadPreviousController = true;
        return;
      }
      void triggerCleanReload(`sw-${Date.now()}`);
    };

    if ("serviceWorker" in navigator) {
      hadPreviousController = Boolean(navigator.serviceWorker.controller);
      navigator.serviceWorker.addEventListener(
        "controllerchange",
        handleControllerChange
      );

      const registerSw = () => {
        navigator.serviceWorker
          .register("/sw.js", { scope: "/", updateViaCache: "none" })
          .then((reg) => {
            if (disposed) return;
            swRegistration = reg;

            // Immediately activate any waiting worker
            if (reg.waiting) {
              reg.waiting.postMessage({ type: "SKIP_WAITING" });
            }

            reg.addEventListener("updatefound", () => {
              const installing = reg.installing;
              if (!installing) return;
              installing.addEventListener("statechange", () => {
                if (
                  installing.state === "installed" &&
                  navigator.serviceWorker.controller
                ) {
                  installing.postMessage({ type: "SKIP_WAITING" });
                }
              });
            });

            reg.update().catch(() => {});
          })
          .catch(() => {});
      };

      if (document.readyState === "complete") {
        registerSw();
      } else {
        window.addEventListener("load", registerSw, { once: true });
      }
    }

    // 2. Purge any legacy non-push caches left by older app versions on first boot
    void clearNonPushCaches();

    // 3. Check deployed version on initial load, tab return, bfcache restore, focus, online & interval
    void checkServerVersion(true);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void checkServerVersion(true);
      }
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        void checkServerVersion(true);
      }
    };

    const handleFocus = () => {
      void checkServerVersion(false);
    };

    const handleOnline = () => {
      void checkServerVersion(true);
    };

    // 4. Auto-recover if an open tab tries to load an old Next.js JS chunk after a fresh deploy
    const recoverFromChunkError = (rawMessage: string) => {
      if (!isChunkLoadFailure(rawMessage)) return;
      try {
        const lastTs = Number(
          window.sessionStorage.getItem(CHUNK_RELOAD_TS_KEY) || "0"
        );
        if (Date.now() - lastTs < 60_000) return;
        window.sessionStorage.setItem(CHUNK_RELOAD_TS_KEY, String(Date.now()));
      } catch {
        // ignore storage errors
      }
      void triggerCleanReload();
    };

    const handleWindowError = (event: ErrorEvent) => {
      const msg = event.message || event.error?.message || "";
      if (msg) recoverFromChunkError(String(msg));
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const msg =
        typeof reason === "string"
          ? reason
          : reason instanceof Error
            ? `${reason.name}: ${reason.message}`
            : "";
      if (msg) recoverFromChunkError(msg);
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void checkServerVersion(false);
      }
    }, VERSION_CHECK_INTERVAL_MS);

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("online", handleOnline);
    window.addEventListener("error", handleWindowError);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    return () => {
      disposed = true;
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("error", handleWindowError);
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener(
          "controllerchange",
          handleControllerChange
        );
      }
    };
  }, []);

  return null;
}
