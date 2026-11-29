"use client";

import {
  getTodayDateKey,
  getLocalDailyDhikrRecord,
  setLocalDailyDhikrRecord,
  saveDailyDhikrProgress,
  subscribeToDailyDhikrProgress,
  recalculateRecord,
  type DailyDhikrRecord,
} from "@/lib/dhikr-progress";

export type DhikrCategory =
  | "all"
  | "post_prayer"
  | "morning"
  | "evening"
  | "daily_praises"
  | "custom";

export interface DhikrDefinition {
  id: string;
  category: "post_prayer" | "morning" | "evening" | "daily_praises" | "custom";
  titleDe: string;
  titleEn: string;
  arabic: string;
  transliteration: string;
  meaningDe: string;
  meaningEn: string;
  benefitDe: string;
  benefitEn: string;
  target: number;
  isCustom?: boolean;
}

export interface DhikrActiveItem extends DhikrDefinition {
  count: number;
}

export interface DhikrStreakStats {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  totalRepetitionsToday: number;
  completedGoalsToday: number;
  totalGoalsToday: number;
  streakDaysList: string[];
  totalAllTimeRepetitions: number;
}

export const PRESCRIBED_ADHKAR: DhikrDefinition[] = [
  // --- POST-PRAYER (Nach dem Gebet) ---
  {
    id: "post_prayer_subhanallah",
    category: "post_prayer",
    titleDe: "SubhanAllah (33x)",
    titleEn: "SubhanAllah (33x)",
    arabic: "سُبْحَانَ ٱللَّٰهِ",
    transliteration: "SubhanAllah",
    meaningDe: "Gepriesen sei Allah.",
    meaningEn: "Glory be to Allah.",
    benefitDe:
      "Nach jedem Pflichtgebet 33-mal gesprochen, tilgt es Sünden und mehrt den Lohn gewaltig. (Sahih Muslim)",
    benefitEn:
      "Recited 33 times after obligatory prayers, it erases sins and multiplies reward. (Sahih Muslim)",
    target: 33,
  },
  {
    id: "post_prayer_alhamdulillah",
    category: "post_prayer",
    titleDe: "Alhamdulillah (33x)",
    titleEn: "Alhamdulillah (33x)",
    arabic: "ٱلْحَمْدُ لِلَّٰهِ",
    transliteration: "Alhamdulillah",
    meaningDe: "Alles Lob und aller Dank gebührt Allah.",
    meaningEn: "All praise and gratitude is due to Allah.",
    benefitDe:
      "Füllt die Waagschale der guten Taten am Tage des Gerichts. (Sahih Muslim)",
    benefitEn:
      "Fills the scale of good deeds heavily on the Day of Judgment. (Sahih Muslim)",
    target: 33,
  },
  {
    id: "post_prayer_allahuakbar",
    category: "post_prayer",
    titleDe: "Allahu Akbar (34x)",
    titleEn: "Allahu Akbar (34x)",
    arabic: "ٱللَّٰهُ أَكْبَرُ",
    transliteration: "Allahu Akbar",
    meaningDe: "Allah ist der Allergrößte.",
    meaningEn: "Allah is the Greatest.",
    benefitDe:
      "Schließt die Lobpreisung nach dem Gebet ab und vollendet das hundertfache Gedenken. (Sahih Muslim)",
    benefitEn:
      "Completes the post-prayer tasbih and crowns the hundredfold remembrance. (Sahih Muslim)",
    target: 34,
  },
  {
    id: "post_prayer_tahlil",
    category: "post_prayer",
    titleDe: "Tahlil nach dem Gebet",
    titleEn: "Tahlil Post-Prayer",
    arabic:
      "لَا إِلَٰهَ إِلَّا ٱللَّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ ٱلْمُلْكُ وَلَهُ ٱلْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
    transliteration:
      "La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa Huwa 'ala kulli shay'in Qadeer",
    meaningDe:
      "Es gibt keine Gottheit außer Allah allein ohne Partner. Sein ist die Herrschaft und Sein das Lob, und Er ist über alle Dinge mächtig.",
    meaningEn:
      "There is no deity except Allah alone without partner. His is the dominion and His the praise, and He has power over all things.",
    benefitDe:
      "Wer diesen Tahlil nach dem 99-fachen Tasbih spricht, dem werden alle Verfehlungen vergeben, selbst wenn sie wie der Meerschaum wären. (Sahih Muslim)",
    benefitEn:
      "Whoever recites this following the 99 praises has all their minor sins forgiven, even if like sea foam. (Sahih Muslim)",
    target: 1,
  },

  // --- MORNING ADHKAR (Morgen-Adhkar) ---
  {
    id: "morning_ayat_al_kursi",
    category: "morning",
    titleDe: "Ayat al-Kursi (Thronvers)",
    titleEn: "Ayat al-Kursi (Throne Verse)",
    arabic:
      "ٱللَّٰهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ",
    transliteration:
      "Allahu la ilaha illa Huwal-Hayyul-Qayyum, la ta'khudhuhu sinatun wa la nawm...",
    meaningDe:
      "Allah – es gibt keinen Gott außer Ihm, dem Lebendigen, dem Beständigen. Ihn überkommt weder Schlummer noch Schlaf...",
    meaningEn:
      "Allah! There is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep...",
    benefitDe:
      "Wer diesen erhabenen Vers morgens rezitiert, bleibt vor den Einflüsterungen der Teufel bis zum Abend geschützt. (al-Hakim, Sahih)",
    benefitEn:
      "Whoever recites this verse in the morning is granted divine protection from devils until evening. (al-Hakim, Sahih)",
    target: 1,
  },
  {
    id: "morning_subhanallahi_wa_bihamdihi",
    category: "morning",
    titleDe: "SubhanAllahi wa bihamdihi (100x)",
    titleEn: "SubhanAllahi wa bihamdihi (100x)",
    arabic: "سُبْحَانَ ٱللَّٰهِ وَبِحَمْدِهِ",
    transliteration: "SubhanAllahi wa bihamdihi",
    meaningDe: "Gepriesen sei Allah und Sein ist das Lob.",
    meaningEn: "Glory and praise be to Allah.",
    benefitDe:
      "Niemand wird am Tag des Gerichts mit etwas Besserem hervortreten, außer jemand, der das Gleiche oder mehr gesagt hat. (Sahih Muslim)",
    benefitEn:
      "None will bring anything superior on the Day of Resurrection, except one who said the same or more. (Sahih Muslim)",
    target: 100,
  },
  {
    id: "morning_radheetu_billah",
    category: "morning",
    titleDe: "Radheetu billahi Rabba (3x)",
    titleEn: "Radheetu billahi Rabba (3x)",
    arabic:
      "رَضِيتُ بِٱللَّٰهِ رَبًّا وَبِٱلْإِسْلَامِ دِينًا وَبِمُحَمَّدٍ صَلَّى ٱللَّٰهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
    transliteration:
      "Radheetu billahi Rabba, wa bil-Islami deena, wa bi-Muhammadin sallallahu 'alayhi wa sallama Nabiyya",
    meaningDe:
      "Ich bin zufrieden mit Allah als meinem Herrn, mit dem Islam als meiner Religion und mit Muhammad ﷺ als meinem Propheten.",
    meaningEn:
      "I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad ﷺ as my Prophet.",
    benefitDe:
      "Wer dies morgens 3-mal spricht, dem gebührt das Recht, dass Allah ihn am Auferstehungstag zufriedenstellt. (Abu Dawud, Tirmidhi)",
    benefitEn:
      "Whoever recites this 3 times in the morning, Allah takes it upon Himself to please them on Judgment Day. (Abu Dawud, Tirmidhi)",
    target: 3,
  },

  // --- EVENING ADHKAR (Abend-Adhkar) ---
  {
    id: "evening_audhu_bi_kalimatillah",
    category: "evening",
    titleDe: "A'udhu bi kalimatillah (3x)",
    titleEn: "A'udhu bi kalimatillah (3x)",
    arabic: "أَعُوذُ بِكَلِمَاتِ ٱللَّٰهِ ٱلتَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    transliteration:
      "A'udhu bi kalimatillahit-tammati min sharri ma khalaq",
    meaningDe:
      "Ich nehme Zuflucht bei den vollkommenen Worten Allahs vor dem Übel dessen, was Er erschaffen hat.",
    meaningEn:
      "I seek refuge in the perfect words of Allah from the evil of what He has created.",
    benefitDe:
      "Schützt den Gläubigen am Abend vor jedem schädlichen Stich, Insekt oder verborgenem Unheil der Nacht. (Sahih Muslim)",
    benefitEn:
      "Protects the believer from stings, bites, and hidden perils throughout the night. (Sahih Muslim)",
    target: 3,
  },
  {
    id: "evening_bismillahil_ladhi",
    category: "evening",
    titleDe: "Bismillahil-ladhi la yadurru (3x)",
    titleEn: "Bismillahil-ladhi la yadurru (3x)",
    arabic:
      "بِسْمِ ٱللَّٰهِ ٱلَّذِى لَا يَضُرُّ مَعَ ٱسْمِهِۦ شَىْءٌ فِى ٱلْأَرْضِ وَلَا فِى ٱلسَّمَاءِ وَهُوَ ٱلسَّمِيعُ ٱلْعَلِيمُ",
    transliteration:
      "Bismillahil-ladhi la yadurru ma'asmihi shay'un fil-ardi wa la fis-sama'i wa Huwas-Sami'ul-'Aleem",
    meaningDe:
      "Im Namen Allahs, mit Dessen Namen nichts Schaden anrichten kann, weder auf der Erde noch im Himmel, und Er ist der Allhörende, der Allwissende.",
    meaningEn:
      "In the Name of Allah, with Whose Name nothing can cause harm in the earth nor in the heavens, and He is the All-Hearing, the All-Knowing.",
    benefitDe:
      "Wer dieses Bittgebet abends dreimal spricht, dem schadet bis zum Morgen absolut nichts. (Abu Dawud, at-Tirmidhi)",
    benefitEn:
      "Whoever recites this thrice at evening, nothing can bring them harm until morning. (Abu Dawud, at-Tirmidhi)",
    target: 3,
  },

  // --- DAILY PRAISES (Tägliche Lobpreisungen) ---
  {
    id: "daily_salawat",
    category: "daily_praises",
    titleDe: "Salawat auf den Propheten ﷺ (10x)",
    titleEn: "Salawat on the Prophet ﷺ (10x)",
    arabic: "ٱللَّٰهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ",
    transliteration: "Allahumma salli 'ala Muhammadin wa 'ala aali Muhammad",
    meaningDe:
      "O Allah, schenke Muhammad und der Familie Muhammads Deine Segnungen und Barmherzigkeit.",
    meaningEn:
      "O Allah, bestow blessings upon Muhammad and upon the family of Muhammad.",
    benefitDe:
      "Wer zehnmal am Tag Segenswünsche ausspricht, erlangt die Fürsprache des Propheten ﷺ am Jüngsten Tag. (at-Tabarani)",
    benefitEn:
      "Whoever invokes blessings 10 times gains the intercession of the Prophet ﷺ on Judgment Day. (at-Tabarani)",
    target: 10,
  },
  {
    id: "daily_astaghfirullah",
    category: "daily_praises",
    titleDe: "Astaghfirullah (100x)",
    titleEn: "Astaghfirullah (100x)",
    arabic: "أَسْتَغْفِرُ ٱللَّٰهَ وَأَتُوبُ إِلَيْهِ",
    transliteration: "Astaghfirullah wa atoobu ilayh",
    meaningDe: "Ich bitte Allah um Vergebung und kehre reuevoll zu Ihm um.",
    meaningEn: "I seek forgiveness from Allah and repent unto Him.",
    benefitDe:
      "Befreit von Trauer, öffnet Türen der Versorgung und tilgt Sünden. Der Gesandte ﷺ sprach dies über 70- bis 100-mal täglich. (Sahih al-Bukhari)",
    benefitEn:
      "Relieves sorrow, opens doors of sustenance, and pardons misdeeds. The Prophet ﷺ sought it over 70–100 times daily. (Sahih al-Bukhari)",
    target: 100,
  },
  {
    id: "daily_hawqala",
    category: "daily_praises",
    titleDe: "Hawqala (Schatz des Paradieses)",
    titleEn: "Hawqala (Treasure of Paradise)",
    arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ ٱلْعَلِىِّ ٱلْعَظِيمِ",
    transliteration: "La hawla wa la quwwata illa billahil-'Aliyyil-'Adheem",
    meaningDe:
      "Es gibt weder Macht noch Kraft außer durch Allah, den Erhabenen, den Gewaltigen.",
    meaningEn:
      "There is no power nor might except through Allah, the Most High, the Supreme.",
    benefitDe:
      "Ein Schatz unter den Schätzen des Paradieses und ein Heilmittel für Kummer und Ohnmacht. (Sahih al-Bukhari)",
    benefitEn:
      "One of the subterranean treasures of Paradise, granting peace in times of helplessness. (Sahih al-Bukhari)",
    target: 33,
  },
  {
    id: "daily_yunus",
    category: "daily_praises",
    titleDe: "Gebet des Yunus (Dhun-Nun)",
    titleEn: "Supplication of Yunus",
    arabic: "لَّآ إِلَٰهَ إِلَّآ أَنتَ سُبْحَٰنَكَ إِنِّى كُنتُ مِنَ ٱلظَّٰلِمِينَ",
    transliteration:
      "La ilaha illa Anta subhanaka inni kuntu minaz-zalimeen",
    meaningDe:
      "Es gibt keine Gottheit außer Dir! Gepriesen seist Du! Gewiss, ich gehörte zu den Ungerechten.",
    meaningEn:
      "There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.",
    benefitDe:
      "Kein Muslim bittet in Bedrängnis mit diesen Worten, ohne dass Allah seine Not lindert. (at-Tirmidhi)",
    benefitEn:
      "No Muslim supplicates with these words in distress without Allah removing their affliction. (at-Tirmidhi)",
    target: 40,
  },
];

const CUSTOM_STORAGE_KEY = "nejat_custom_adhkar_v2";
const STREAK_STORAGE_KEY = "nejat_dhikr_streak_v1";
const SETTINGS_AUDIO_KEY = "nejat_dhikr_audio_enabled";
const SETTINGS_HAPTIC_KEY = "nejat_dhikr_haptic_enabled";

export function getStoredCustomAdhkarList(): DhikrDefinition[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredCustomAdhkarList(list: DhikrDefinition[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // Ignore storage quota
  }
}

export function getAllDhikrDefinitions(): DhikrDefinition[] {
  const custom = getStoredCustomAdhkarList();
  return [...PRESCRIBED_ADHKAR, ...custom];
}

export function getDhikrAudioEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = localStorage.getItem(SETTINGS_AUDIO_KEY);
    return raw !== null ? raw === "true" : true;
  } catch {
    return true;
  }
}

export function setDhikrAudioEnabled(val: boolean) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SETTINGS_AUDIO_KEY, String(val));
  } catch {
    // ignore
  }
}

export function getDhikrHapticEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = localStorage.getItem(SETTINGS_HAPTIC_KEY);
    return raw !== null ? raw === "true" : true;
  } catch {
    return true;
  }
}

export function setDhikrHapticEnabled(val: boolean) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SETTINGS_HAPTIC_KEY, String(val));
  } catch {
    // ignore
  }
}

// Synthesize pleasant tactile audio chimes without external assets
export function playTactileClick() {
  if (typeof window === "undefined" || !getDhikrAudioEnabled()) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    // Soft high-frequency wooden bead / tap frequency
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.04);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.05);
  } catch {
    // Ignore audio permission/context errors
  }
}

export function playCompletionChime() {
  if (typeof window === "undefined" || !getDhikrAudioEnabled()) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    // Two warm celebratory bell tones: F5 and C6
    const freqs = [698.46, 1046.5];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + idx * 0.12;

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.65);
    });
  } catch {
    // Ignore audio context errors
  }
}

export function triggerTactileHaptic(type: "click" | "complete" | "reset" = "click") {
  if (typeof window === "undefined" || !getDhikrHapticEnabled()) return;
  try {
    if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
      return;
    }
    if (type === "complete") {
      navigator.vibrate([40, 60, 80]);
    } else if (type === "reset") {
      navigator.vibrate([50, 30]);
    } else {
      navigator.vibrate(25);
    }
  } catch {
    // Ignore haptic restrictions
  }
}

// Consecutive Day Streak computation
export function getStoredStreakStats(): {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  activeDates: string[];
  totalAllTimeRepetitions: number;
} {
  if (typeof window === "undefined") {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: "",
      activeDates: [],
      totalAllTimeRepetitions: 0,
    };
  }

  try {
    const raw = localStorage.getItem(STREAK_STORAGE_KEY);
    if (!raw) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: "",
        activeDates: [],
        totalAllTimeRepetitions: 0,
      };
    }
    const parsed = JSON.parse(raw);
    return {
      currentStreak: Math.max(0, Number(parsed.currentStreak) || 0),
      longestStreak: Math.max(0, Number(parsed.longestStreak) || 0),
      lastActiveDate: String(parsed.lastActiveDate || ""),
      activeDates: Array.isArray(parsed.activeDates) ? parsed.activeDates : [],
      totalAllTimeRepetitions: Math.max(
        0,
        Number(parsed.totalAllTimeRepetitions) || 0
      ),
    };
  } catch {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: "",
      activeDates: [],
      totalAllTimeRepetitions: 0,
    };
  }
}

export function updateStreakOnRepetition(delta: number = 1) {
  if (typeof window === "undefined") return;
  const today = getTodayDateKey();
  const prev = getStoredStreakStats();

  const isTodayActive = prev.activeDates.includes(today);
  const nextActiveDates = isTodayActive
    ? prev.activeDates
    : [...prev.activeDates.slice(-60), today];

  let nextStreak = prev.currentStreak;

  if (prev.lastActiveDate !== today) {
    if (!prev.lastActiveDate) {
      nextStreak = 1;
    } else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayKey = getTodayDateKey(yesterday);

      if (prev.lastActiveDate === yesterdayKey) {
        nextStreak = prev.currentStreak + 1;
      } else {
        nextStreak = 1;
      }
    }
  }

  const nextLongest = Math.max(prev.longestStreak, nextStreak);
  const nextTotalRepetitions = Math.max(
    0,
    prev.totalAllTimeRepetitions + delta
  );

  const updated = {
    currentStreak: nextStreak,
    longestStreak: nextLongest,
    lastActiveDate: today,
    activeDates: nextActiveDates,
    totalAllTimeRepetitions: nextTotalRepetitions,
  };

  try {
    localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }

  return updated;
}
