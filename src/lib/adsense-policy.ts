export const ADSENSE_CLIENT_ID =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() || "ca-pub-5395834416812530";

export const ADSENSE_SCRIPT_ID = "nejat-adsense-script";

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
 * Synchronous inline <head> script that:
 * 1. Immediately sets `data-ads-blocked="true"` on excluded routes (including /quran) before paint.
 * 2. Immediately injects the official Google AdSense Auto Ads script on all allowed live routes
 *    so crawlers and visitors on every feature page (Azan, Tasbih, etc.) load ads without delay.
 */
export const INITIAL_ADSENSE_HEAD_SCRIPT = `(function(){try{var p=location.pathname||"/";if(p.length>1)p=p.replace(/\\/+$/,"");var h=(location.hostname||"").toLowerCase();var isPreview=h==="localhost"||h==="127.0.0.1"||h.endsWith(".run.app")||h.endsWith(".local");var ex=${JSON.stringify(
  EXCLUDED_ADSENSE_PREFIXES
)};var blocked=ex.some(function(x){return p===x||p.indexOf(x+"/")===0;});if(blocked||isPreview){document.documentElement.dataset.adsBlocked="true";return;}document.documentElement.dataset.adsBlocked="false";if(!document.getElementById(${JSON.stringify(
  ADSENSE_SCRIPT_ID
)})){var s=document.createElement("script");s.id=${JSON.stringify(
  ADSENSE_SCRIPT_ID
)};s.async=true;s.crossOrigin="anonymous";s.src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}";s.onload=function(){s.dataset.loaded="true";};document.head.appendChild(s);}}catch(e){}})();`;
