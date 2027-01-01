import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

const STORAGE_KEY = "nejat_favorite_tools_v1";

function sanitizeToolKeys(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of input) {
    if (typeof item === "string" && item.trim().length > 0 && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

export function getStoredFavoriteTools(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return sanitizeToolKeys(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveStoredFavoriteTools(keys: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeToolKeys(keys)));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function toggleFavoriteToolKey(current: string[], toolKey: string): string[] {
  const clean = sanitizeToolKeys(current);
  if (clean.includes(toolKey)) {
    return clean.filter((k) => k !== toolKey);
  }
  return [...clean, toolKey];
}

/**
 * Sort tools so all favorited tools appear first (starting in row 1, in pinned order),
 * followed by the remaining tools in localized alphabetical order.
 */
export function sortToolsWithFavorites<T extends { key: string; name: string }>(
  tools: T[],
  favoriteKeys: string[]
): T[] {
  const rank = new Map<string, number>();
  favoriteKeys.forEach((key, idx) => {
    rank.set(key, idx);
  });

  return [...tools].sort((a, b) => {
    const aRank = rank.get(a.key);
    const bRank = rank.get(b.key);
    if (aRank !== undefined && bRank !== undefined) {
      return aRank - bRank;
    }
    if (aRank !== undefined) return -1;
    if (bRank !== undefined) return 1;
    return a.name.localeCompare(b.name);
  });
}

/**
 * Persist favorite feature keys to Firestore under users/{uid}/config/favoriteTools
 * (matches existing isValidDashboardConfig rule: selectedTools + updatedAt).
 */
export async function syncFavoriteToolsToCloud(
  userId: string,
  keys: string[]
): Promise<void> {
  const ref = doc(db, "users", userId, "config", "favoriteTools");
  await setDoc(ref, {
    selectedTools: sanitizeToolKeys(keys),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Subscribe to cloud-synced favorite tools for a signed-in user while preserving
 * instant localStorage hydration and merging local favorites on first login.
 */
export function subscribeFavoriteTools(
  userId: string | undefined,
  onChange: (keys: string[]) => void
): () => void {
  const localKeys = getStoredFavoriteTools();
  onChange(localKeys);

  if (!userId) {
    return () => {};
  }

  const ref = doc(db, "users", userId, "config", "favoriteTools");
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        const cloudKeys = sanitizeToolKeys(snap.data()?.selectedTools);
        saveStoredFavoriteTools(cloudKeys);
        onChange(cloudKeys);
      } else if (localKeys.length > 0) {
        // Seed cloud with existing local favorites so they sync across devices
        syncFavoriteToolsToCloud(userId, localKeys).catch(() => {
          // Non-fatal sync failure
        });
      }
    },
    () => {
      // Fall back silently to localStorage on transient Firestore errors
    }
  );
}
