export const ADSENSE_CLIENT_ID =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() || "ca-pub-5395834416812530";

export const ADSENSE_SCRIPT_ID = "nejat-adsense-script";

export const ADSENSE_SCRIPT_SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`;

/**
 * Route prefixes where ALL Google AdSense ads and internal AdBanner units are strictly forbidden.
 * Every other route across the platform (all 65+ feature pages, Azan, Tasbih, Blog, etc.)
 * is automatically eligible for Google Ads.
 */
export const EXCLUDED_ADSENSE_PREFIXES = [
  "/quran", // Strictly keep the Holy Quran pages ad-free (/quran, /quran/30juz, /quran/[id])
  "/admin",
  "/login",
  "/signup",
  "/subscribe",
  "/et-pricing",
  "/profile",
  "/offline",
  "/api",
  "/privacy",
  "/terms",
  "/imprint",
] as const;

export function normalizeAdPath(pathname: string | null | undefined): string {
  if (!pathname) return "";
  const clean = pathname.split("?")[0].split("#")[0];
  return clean.length > 1 ? clean.replace(/\/+$/, "") : clean;
}

export function isExcludedAdSensePath(pathname: string | null | undefined): boolean {
  const normalized = normalizeAdPath(pathname);
  if (!normalized) return true;
  return EXCLUDED_ADSENSE_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

export function isAllowedAdSensePath(pathname: string | null | undefined): boolean {
  const normalized = normalizeAdPath(pathname);
  if (!normalized) return false;
  return !isExcludedAdSensePath(normalized);
}

/**
 * Lightweight synchronous <head> guard placed immediately BEFORE the static
 * <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5395834416812530" crossorigin="anonymous">.
 *
 * - Never gates AdSense or Google's published GDPR CMP behind any custom cookie banner.
 * - On /quran and excluded routes, sets data-ads-blocked="true" and pauses ad requests before paint.
 * - On all eligible routes, ensures ad requests are unpaused immediately.
 */
export const INITIAL_ADSENSE_HEAD_SCRIPT = `(function(){try{var p=location.pathname||"/";if(p.length>1)p=p.replace(/\\/+$/,"");var ex=${JSON.stringify(
  EXCLUDED_ADSENSE_PREFIXES
)};var blocked=ex.some(function(x){return p===x||p.indexOf(x+"/")===0;});window.adsbygoogle=window.adsbygoogle||[];if(blocked){document.documentElement.dataset.adsBlocked="true";window.adsbygoogle.pauseAdRequests=1;}else{document.documentElement.dataset.adsBlocked="false";window.adsbygoogle.pauseAdRequests=0;}}catch(e){}})();`;
