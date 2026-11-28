"use client";

import { auth, db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { doc, onSnapshot, setDoc, Timestamp } from "firebase/firestore";

export interface DailyDhikrItem {
  id: string;
  titleDe: string;
  titleEn: string;
  arabic: string;
  transliteration: string;
  target: number;
  count: number;
  isCustom: boolean;
}

export interface DailyDhikrRecord {
  date: string;
  items: DailyDhikrItem[];
  totalCount: number;
  completedCount: number;
  updatedAt?: Timestamp;
}

export const DEFAULT_DAILY_ADHKAR: Omit<DailyDhikrItem, "count">[] = [
  {
    id: "subhanallah",
    titleDe: "SubhanAllah",
    titleEn: "SubhanAllah",
    arabic: "سُبْحَانَ ٱللَّٰهِ",
    transliteration: "SubhanAllah",
    target: 33,
    isCustom: false,
  },
  {
    id: "alhamdulillah",
    titleDe: "Alhamdulillah",
    titleEn: "Alhamdulillah",
    arabic: "ٱلْحَمْدُ لِلَّٰهِ",
    transliteration: "Alhamdulillah",
    target: 33,
    isCustom: false,
  },
  {
    id: "allahu-akbar",
    titleDe: "Allahu Akbar",
    titleEn: "Allahu Akbar",
    arabic: "ٱللَّٰهُ أَكْبَرُ",
    transliteration: "Allahu Akbar",
    target: 34,
    isCustom: false,
  },
  {
    id: "astaghfirullah",
    titleDe: "Istighfar",
    titleEn: "Seeking Forgiveness",
    arabic: "أَسْتَغْفِرُ ٱللَّٰهَ",
    transliteration: "Astaghfirullah",
    target: 100,
    isCustom: false,
  },
  {
    id: "salawat",
    titleDe: "Salawat auf den Propheten ﷺ",
    titleEn: "Salawat on the Prophet ﷺ",
    arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ",
    transliteration: "Allahumma salli 'ala Muhammad",
    target: 100,
    isCustom: false,
  },
  {
    id: "tahlil",
    titleDe: "La ilaha illallah",
    titleEn: "La ilaha illallah",
    arabic: "لَا إِلَٰهَ إِلَّا ٱللَّٰهُ",
    transliteration: "La ilaha illallah",
    target: 100,
    isCustom: false,
  },
  {
    id: "hawqala",
    titleDe: "Hawqala",
    titleEn: "Hawqala",
    arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ",
    transliteration: "La hawla wa la quwwata illa billah",
    target: 33,
    isCustom: false,
  },
];

export function getTodayDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const CUSTOM_ADHKAR_KEY = "nejat_custom_adhkar_v1";
const PROGRESS_PREFIX = "nejat_dhikr_progress_";

export function getStoredCustomAdhkar(): Omit<DailyDhikrItem, "count">[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_ADHKAR_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 30) : [];
  } catch {
    return [];
  }
}

export function setStoredCustomAdhkar(items: Omit<DailyDhikrItem, "count">[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CUSTOM_ADHKAR_KEY, JSON.stringify(items.slice(0, 30)));
  } catch {
    // ignore storage errors
  }
}

export function buildDefaultRecord(dateKey: string): DailyDhikrRecord {
  const custom = getStoredCustomAdhkar();
  const combined = [...DEFAULT_DAILY_ADHKAR, ...custom].slice(0, 50).map((item) => ({
    ...item,
    count: 0,
  }));
  return {
    date: dateKey,
    items: combined,
    totalCount: 0,
    completedCount: 0,
  };
}

export function recalculateRecord(
  dateKey: string,
  items: DailyDhikrItem[]
): DailyDhikrRecord {
  const safeItems = items.slice(0, 50).map((item) => ({
    id: String(item.id).slice(0, 64),
    titleDe: String(item.titleDe).slice(0, 120),
    titleEn: String(item.titleEn).slice(0, 120),
    arabic: String(item.arabic || "").slice(0, 500),
    transliteration: String(item.transliteration || "").slice(0, 200),
    target: Math.max(1, Math.min(10000, Number(item.target) || 33)),
    count: Math.max(0, Math.min(100000, Number(item.count) || 0)),
    isCustom: Boolean(item.isCustom),
  }));

  const totalCount = safeItems.reduce((sum, item) => sum + item.count, 0);
  const completedCount = safeItems.filter((item) => item.count >= item.target).length;

  return {
    date: dateKey,
    items: safeItems,
    totalCount,
    completedCount,
  };
}

export function getLocalDailyDhikrRecord(
  dateKey: string = getTodayDateKey()
): DailyDhikrRecord {
  if (typeof window === "undefined") {
    return buildDefaultRecord(dateKey);
  }
  try {
    const raw = localStorage.getItem(`${PROGRESS_PREFIX}${dateKey}`);
    if (!raw) {
      return buildDefaultRecord(dateKey);
    }
    const parsed = JSON.parse(raw) as DailyDhikrRecord;
    if (!Array.isArray(parsed.items)) {
      return buildDefaultRecord(dateKey);
    }
    // Merge in any newly added custom Adhkar missing from today's list
    const existingIds = new Set(parsed.items.map((i) => i.id));
    const custom = getStoredCustomAdhkar()
      .filter((c) => !existingIds.has(c.id))
      .map((c) => ({ ...c, count: 0 }));

    return recalculateRecord(dateKey, [...parsed.items, ...custom]);
  } catch {
    return buildDefaultRecord(dateKey);
  }
}

export function setLocalDailyDhikrRecord(record: DailyDhikrRecord) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      `${PROGRESS_PREFIX}${record.date}`,
      JSON.stringify({
        date: record.date,
        items: record.items,
        totalCount: record.totalCount,
        completedCount: record.completedCount,
      })
    );
  } catch {
    // ignore storage errors
  }
}

export function subscribeToDailyDhikrProgress(
  userId: string | null | undefined,
  dateKey: string,
  callback: (record: DailyDhikrRecord) => void
): () => void {
  callback(getLocalDailyDhikrRecord(dateKey));
  if (!userId || !dateKey) {
    return () => {};
  }

  const path = `users/${userId}/dhikrProgress/${dateKey}`;
  const docRef = doc(db, "users", userId, "dhikrProgress", dateKey);
  return onSnapshot(
    docRef,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data() as DailyDhikrRecord;
        const normalized = recalculateRecord(dateKey, data.items || []);
        setLocalDailyDhikrRecord(normalized);
        // Sync custom definitions locally too
        const customTemplates = normalized.items
          .filter((i) => i.isCustom)
          .map(({ count: _count, ...rest }) => rest);
        if (customTemplates.length > 0) {
          setStoredCustomAdhkar(customTemplates);
        }
        callback(normalized);
      } else {
        callback(getLocalDailyDhikrRecord(dateKey));
      }
    },
    (error) => {
      if (!auth.currentUser || auth.currentUser.uid !== userId) return;
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function saveDailyDhikrProgress(
  userId: string | null | undefined,
  record: DailyDhikrRecord
): Promise<DailyDhikrRecord> {
  const normalized = recalculateRecord(record.date, record.items);
  setLocalDailyDhikrRecord(normalized);

  const customTemplates = normalized.items
    .filter((i) => i.isCustom)
    .map(({ count: _count, ...rest }) => rest);
  setStoredCustomAdhkar(customTemplates);

  if (userId) {
    const path = `users/${userId}/dhikrProgress/${normalized.date}`;
    const docRef = doc(db, "users", userId, "dhikrProgress", normalized.date);
    try {
      await setDoc(docRef, {
        date: normalized.date,
        items: normalized.items,
        totalCount: normalized.totalCount,
        completedCount: normalized.completedCount,
        updatedAt: Timestamp.now(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  return normalized;
}

export function computeDhikrSummary(record: DailyDhikrRecord) {
  const totalItems = record.items.length || 1;
  const completedCount = record.items.filter((i) => i.count >= i.target).length;
  const completionRate = Math.min(
    100,
    Math.round((completedCount / totalItems) * 100)
  );
  return {
    totalCount: record.totalCount,
    completedCount,
    totalItems: record.items.length,
    completionRate,
  };
}
