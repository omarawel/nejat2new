"use client";

export interface LastReadProgress {
  quran?: {
    surah: number;
    surahName: string;
  };
  hadith?: {
    collection: string;
    hadithNumber: string;
  };
  hisnul_muslim?: {
    chapterId: number;
    chapterTitle: string;
  };
}

export interface ReadingMilestones {
  quranSurahsRead: number[];
  hadithsRead: string[];
  hisnulChaptersRead: number[];
}

const PROGRESS_KEY = "nejat_progress";
const MILESTONES_KEY = "nejat_reading_milestones";

export const getLastRead = (): LastReadProgress => {
  if (typeof window === "undefined") {
    return {};
  }
  try {
    const savedProgress = localStorage.getItem(PROGRESS_KEY);
    return savedProgress ? JSON.parse(savedProgress) : {};
  } catch (error) {
    console.error("Error reading progress from localStorage:", error);
    return {};
  }
};

export const getReadingMilestones = (): ReadingMilestones => {
  if (typeof window === "undefined") {
    return { quranSurahsRead: [], hadithsRead: [], hisnulChaptersRead: [] };
  }
  try {
    const raw = localStorage.getItem(MILESTONES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        quranSurahsRead: Array.isArray(parsed.quranSurahsRead)
          ? parsed.quranSurahsRead
          : [],
        hadithsRead: Array.isArray(parsed.hadithsRead) ? parsed.hadithsRead : [],
        hisnulChaptersRead: Array.isArray(parsed.hisnulChaptersRead)
          ? parsed.hisnulChaptersRead
          : [],
      };
    }

    // Seed from existing lastRead if milestones storage doesn't exist yet
    const last = getLastRead();
    return {
      quranSurahsRead: last.quran?.surah ? [last.quran.surah] : [],
      hadithsRead: last.hadith?.hadithNumber
        ? [`${last.hadith.collection}:${last.hadith.hadithNumber}`]
        : [],
      hisnulChaptersRead: last.hisnul_muslim?.chapterId
        ? [last.hisnul_muslim.chapterId]
        : [],
    };
  } catch {
    return { quranSurahsRead: [], hadithsRead: [], hisnulChaptersRead: [] };
  }
};

export const setLastRead = (
  type: keyof LastReadProgress,
  data: LastReadProgress[keyof LastReadProgress]
) => {
  if (typeof window === "undefined") {
    return;
  }
  try {
    const currentProgress = getLastRead();
    const newProgress = {
      ...currentProgress,
      [type]: data,
    };
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(newProgress));

    const milestones = getReadingMilestones();
    if (type === "quran" && data && "surah" in data) {
      if (!milestones.quranSurahsRead.includes(data.surah)) {
        milestones.quranSurahsRead.push(data.surah);
      }
    } else if (type === "hadith" && data && "hadithNumber" in data) {
      const key = `${data.collection}:${data.hadithNumber}`;
      if (!milestones.hadithsRead.includes(key)) {
        milestones.hadithsRead.push(key);
      }
    } else if (type === "hisnul_muslim" && data && "chapterId" in data) {
      if (!milestones.hisnulChaptersRead.includes(data.chapterId)) {
        milestones.hisnulChaptersRead.push(data.chapterId);
      }
    }
    localStorage.setItem(MILESTONES_KEY, JSON.stringify(milestones));
  } catch (error) {
    console.error("Error saving progress to localStorage:", error);
  }
};
