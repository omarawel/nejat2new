/**
 * Personal Ibadah & Study Calendar Reminders (Quran, Hadith, Hisnul Muslim, Dhikr, Khutbah, Dua, Custom).
 * Works offline-first for all users (guests & signed-in) with local scheduling,
 * Web Audio gentle chime, browser Notifications, RFC 5545 .ics calendar export,
 * and one-click Google Calendar sync.
 */

export type StudyReminderCategory =
  | "quran"
  | "hadith"
  | "hisnul-muslim"
  | "dhikr"
  | "khutbah"
  | "dua"
  | "custom";

export type StudyReminderRepeat = "once" | "daily" | "weekly";

export type StudyReminderScheduleMode = "fixed" | "prayer";

export type StudyReminderPrayerKey = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

export type StudyReminderPrayerRelation = "before" | "after";

export type PrayerTimingsMap = Record<StudyReminderPrayerKey, string>;

export const STUDY_REMINDER_PRAYERS: StudyReminderPrayerKey[] = [
  "Fajr",
  "Dhuhr",
  "Asr",
  "Maghrib",
  "Isha",
];

export const STUDY_REMINDER_PRAYER_OFFSETS: number[] = [5, 10, 15, 20, 30, 45, 60];

export interface StudyReminder {
  id: string;
  title: string;
  category: StudyReminderCategory;
  targetPath: string;
  /** Local date YYYY-MM-DD */
  date: string;
  /** Local 24-hour time HH:MM (used directly in fixed mode, and as offline fallback in prayer mode) */
  time: string;
  repeat: StudyReminderRepeat;
  /** 0 = Sunday .. 6 = Saturday (used when repeat === "weekly") */
  weekdays: number[];
  note: string;
  soundEnabled: boolean;
  enabled: boolean;
  lastTriggeredKey?: string;
  createdAtIso: string;
  /** Optional prayer-relative scheduling (defaults to "fixed") */
  scheduleMode?: StudyReminderScheduleMode;
  prayerKey?: StudyReminderPrayerKey;
  prayerRelation?: StudyReminderPrayerRelation;
  prayerOffsetMinutes?: number;
}

export interface StudyReminderPreset {
  category: StudyReminderCategory;
  labelDe: string;
  labelEn: string;
  defaultTitleDe: string;
  defaultTitleEn: string;
  defaultPath: string;
  defaultTime: string;
}

export const STUDY_REMINDER_PRESETS: StudyReminderPreset[] = [
  {
    category: "quran",
    labelDe: "Koran / Mushaf",
    labelEn: "Quran / Mushaf",
    defaultTitleDe: "Koran im Mushaf lesen",
    defaultTitleEn: "Read Quran in Mushaf",
    defaultPath: "/quran/mushaf",
    defaultTime: "20:00",
  },
  {
    category: "hadith",
    labelDe: "Hadith",
    labelEn: "Hadith",
    defaultTitleDe: "Authentische Hadithe studieren",
    defaultTitleEn: "Study Authentic Hadiths",
    defaultPath: "/hadith",
    defaultTime: "13:00",
  },
  {
    category: "hisnul-muslim",
    labelDe: "Hisnul Muslim",
    labelEn: "Hisnul Muslim",
    defaultTitleDe: "Hisnul Muslim Bittgebete lesen",
    defaultTitleEn: "Read Hisnul Muslim Supplications",
    defaultPath: "/hisnul-muslim",
    defaultTime: "07:30",
  },
  {
    category: "dhikr",
    labelDe: "Dhikr",
    labelEn: "Dhikr",
    defaultTitleDe: "Morgen- & Abend-Dhikr",
    defaultTitleEn: "Morning & Evening Dhikr",
    defaultPath: "/dhikr",
    defaultTime: "18:00",
  },
  {
    category: "khutbah",
    labelDe: "Jumu'ah Khutbah",
    labelEn: "Jumu'ah Khutbah",
    defaultTitleDe: "Jumu'ah Khutbah & Sura Al-Kahf",
    defaultTitleEn: "Jumu'ah Khutbah & Surah Al-Kahf",
    defaultPath: "/khutbah-of-the-week",
    defaultTime: "10:00",
  },
  {
    category: "dua",
    labelDe: "Dua",
    labelEn: "Dua",
    defaultTitleDe: "Zeit für Dua & Reflexion",
    defaultTitleEn: "Time for Dua & Reflection",
    defaultPath: "/dua",
    defaultTime: "21:30",
  },
  {
    category: "custom",
    labelDe: "Eigene Aufgabe",
    labelEn: "Custom",
    defaultTitleDe: "Islamische Lernzeit",
    defaultTitleEn: "Islamic Study Session",
    defaultPath: "/reminders",
    defaultTime: "19:00",
  },
];

export const STUDY_REMINDERS_STORAGE_KEY = "nejat_study_reminders_v1";
export const STUDY_REMINDERS_EVENT = "nejat-study-reminders-updated";

export function getPresetByCategory(category: StudyReminderCategory): StudyReminderPreset {
  return (
    STUDY_REMINDER_PRESETS.find((p) => p.category === category) ||
    STUDY_REMINDER_PRESETS[0]
  );
}

export function isValidCategory(value: string | null): value is StudyReminderCategory {
  return STUDY_REMINDER_PRESETS.some((p) => p.category === value);
}

export function pad2(n: number): string {
  return String(Math.floor(Math.max(0, n))).padStart(2, "0");
}

export function getLocalDateString(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getLocalTimeString(date: Date = new Date()): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function getReminderFireKey(reminder: StudyReminder, now: Date = new Date()): string {
  return `${reminder.id}:${getLocalDateString(now)}:${getLocalTimeString(now)}`;
}

export function parseTimeParts(time: string): { hour: number; minute: number } | null {
  const m = /^(\d{2}):(\d{2})$/.exec(time.trim());
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return { hour, minute };
}

export function parseLocalDateParts(
  dateStr: string
): { year: number; month: number; day: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

/**
 * Computes HH:MM given a base prayer time ("HH:MM"), before/after relation, and offset in minutes.
 */
export function computePrayerRelativeTime(
  prayerHHMM: string,
  relation: StudyReminderPrayerRelation,
  offsetMinutes: number
): string | null {
  const parts = parseTimeParts(prayerHHMM);
  if (!parts) return null;
  const safeOffset = Math.max(0, Math.min(240, Math.round(offsetMinutes)));
  const delta = relation === "before" ? -safeOffset : safeOffset;
  const total = (((parts.hour * 60 + parts.minute + delta) % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
}

/**
 * Resolves the effective HH:MM trigger time for a reminder, taking into account
 * prayer-relative schedules when today's prayer timings are available.
 */
export function resolveEffectiveReminderTime(
  reminder: StudyReminder,
  prayerTimings?: PrayerTimingsMap | null
): string {
  if (
    reminder.scheduleMode === "prayer" &&
    reminder.prayerKey &&
    prayerTimings &&
    prayerTimings[reminder.prayerKey]
  ) {
    const computed = computePrayerRelativeTime(
      prayerTimings[reminder.prayerKey],
      reminder.prayerRelation || "before",
      reminder.prayerOffsetMinutes ?? 15
    );
    if (computed) return computed;
  }
  return reminder.time;
}

/**
 * Formats a concise human-readable bilingual label for prayer-relative reminders
 * (e.g. "15 Min. vor Asr" / "15 min before Asr").
 */
export function formatPrayerRelationLabel(
  reminder: Pick<StudyReminder, "scheduleMode" | "prayerKey" | "prayerRelation" | "prayerOffsetMinutes">,
  lang: "de" | "en"
): string | null {
  if (reminder.scheduleMode !== "prayer" || !reminder.prayerKey) return null;
  const mins = Math.max(0, Math.round(reminder.prayerOffsetMinutes ?? 15));
  const relation = reminder.prayerRelation || "before";
  if (mins === 0) {
    return lang === "de" ? `Zum ${reminder.prayerKey}-Gebet` : `At ${reminder.prayerKey}`;
  }
  if (lang === "de") {
    return `${mins} Min. ${relation === "before" ? "vor" : "nach"} ${reminder.prayerKey}`;
  }
  return `${mins} min ${relation === "before" ? "before" : "after"} ${reminder.prayerKey}`;
}

/**
 * Checks whether a scheduled study reminder should fire at `now`.
 */
export function isStudyReminderDue(
  reminder: StudyReminder,
  now: Date = new Date(),
  prayerTimings?: PrayerTimingsMap | null
): boolean {
  if (!reminder.enabled) return false;
  const effectiveTime = resolveEffectiveReminderTime(reminder, prayerTimings);
  if (!parseTimeParts(effectiveTime)) return false;

  const nowTime = getLocalTimeString(now);
  if (nowTime !== effectiveTime) return false;

  const nowDate = getLocalDateString(now);
  const fireKey = getReminderFireKey(reminder, now);
  if (reminder.lastTriggeredKey === fireKey) return false;

  if (reminder.repeat === "once") {
    return reminder.date === nowDate;
  }

  if (reminder.repeat === "daily") {
    return !reminder.date || nowDate >= reminder.date;
  }

  if (reminder.repeat === "weekly") {
    const days = reminder.weekdays.length > 0 ? reminder.weekdays : [now.getDay()];
    return days.includes(now.getDay()) && (!reminder.date || nowDate >= reminder.date);
  }

  return false;
}

/**
 * Computes the next upcoming local Date when this reminder will fire,
 * or null if disabled / one-time in the past.
 */
export function getNextReminderDate(
  reminder: StudyReminder,
  now: Date = new Date(),
  prayerTimings?: PrayerTimingsMap | null
): Date | null {
  if (!reminder.enabled) return null;
  const effectiveTime = resolveEffectiveReminderTime(reminder, prayerTimings);
  const timeParts = parseTimeParts(effectiveTime);
  if (!timeParts) return null;

  if (reminder.repeat === "once") {
    const dp = parseLocalDateParts(reminder.date);
    if (!dp) return null;
    const candidate = new Date(
      dp.year,
      dp.month - 1,
      dp.day,
      timeParts.hour,
      timeParts.minute,
      0,
      0
    );
    return candidate.getTime() >= now.getTime() - 59_000 ? candidate : null;
  }

  const startParts = parseLocalDateParts(reminder.date);
  const startFloor = startParts
    ? new Date(startParts.year, startParts.month - 1, startParts.day, 0, 0, 0, 0)
    : null;

  const weeklyDays =
    reminder.repeat === "weekly" && reminder.weekdays.length > 0
      ? reminder.weekdays
      : [0, 1, 2, 3, 4, 5, 6];

  for (let offset = 0; offset <= 366; offset += 1) {
    const probe = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + offset,
      timeParts.hour,
      timeParts.minute,
      0,
      0
    );
    if (probe.getTime() < now.getTime() - 59_000) continue;
    if (startFloor && probe.getTime() < startFloor.getTime()) continue;
    if (reminder.repeat === "daily") return probe;
    if (reminder.repeat === "weekly" && weeklyDays.includes(probe.getDay())) {
      return probe;
    }
  }

  return null;
}

export function loadStudyReminders(): StudyReminder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STUDY_REMINDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StudyReminder =>
        Boolean(item) &&
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        typeof item.time === "string"
    );
  } catch {
    return [];
  }
}

export function saveStudyReminders(reminders: StudyReminder[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STUDY_REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
    window.dispatchEvent(new CustomEvent(STUDY_REMINDERS_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Plays a gentle, respectful 3-note warm chime using the browser Web Audio API.
 */
export function playGentleReminderChime(): void {
  if (typeof window === "undefined") return;
  try {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) return;
    const ctx = new AudioContextCtor();
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.16 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.16 + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.7);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1500);
  } catch {
    // Ignore audio context autoplay restrictions
  }
}

const ICS_WEEKDAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

function formatIcsLocalDateTime(date: Date): string {
  return (
    `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}` +
    `T${pad2(date.getHours())}${pad2(date.getMinutes())}00`
  );
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function buildRrule(reminder: StudyReminder): string | null {
  if (reminder.repeat === "daily") {
    return "FREQ=DAILY";
  }
  if (reminder.repeat === "weekly") {
    const days = (reminder.weekdays.length > 0 ? reminder.weekdays : [5])
      .filter((d) => d >= 0 && d <= 6)
      .map((d) => ICS_WEEKDAYS[d]);
    if (days.length > 0) {
      return `FREQ=WEEKLY;BYDAY=${Array.from(new Set(days)).join(",")}`;
    }
    return "FREQ=WEEKLY";
  }
  return null;
}

/**
 * Generates an RFC 5545 .ics calendar file so Apple Calendar, Android Calendar,
 * Outlook, and Thunderbird trigger native offline reminders even when the browser is closed.
 */
export function buildStudyReminderIcs(
  reminder: StudyReminder,
  siteOrigin = "https://nejatpro.com",
  prayerTimings?: PrayerTimingsMap | null
): string {
  const effectiveTime = resolveEffectiveReminderTime(reminder, prayerTimings);
  const startDate =
    getNextReminderDate({ ...reminder, enabled: true }, new Date(), prayerTimings) ||
    (() => {
      const dp = parseLocalDateParts(reminder.date);
      const tp = parseTimeParts(effectiveTime) || { hour: 20, minute: 0 };
      if (dp) {
        return new Date(dp.year, dp.month - 1, dp.day, tp.hour, tp.minute, 0, 0);
      }
      const d = new Date();
      d.setHours(tp.hour, tp.minute, 0, 0);
      return d;
    })();

  const endDate = new Date(startDate.getTime() + 20 * 60 * 1000);
  const dtStamp = formatIcsLocalDateTime(new Date());
  const dtStart = formatIcsLocalDateTime(startDate);
  const dtEnd = formatIcsLocalDateTime(endDate);
  const fullUrl = `${siteOrigin.replace(/\/$/, "")}${
    reminder.targetPath.startsWith("/") ? reminder.targetPath : `/${reminder.targetPath}`
  }`;
  const prayerHint = formatPrayerRelationLabel(reminder, "en");
  const description = [prayerHint ? `Schedule: ${prayerHint}` : "", reminder.note, fullUrl]
    .filter(Boolean)
    .join("\n");
  const rrule = buildRrule(reminder);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Nejat Pro//Ibadah & Study Calendar//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${reminder.id}@nejatpro.com`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(`Nejat Pro: ${reminder.title}`)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `URL:${fullUrl}`,
    ...(rrule ? [`RRULE:${rrule}`] : []),
    "BEGIN:VALARM",
    "TRIGGER:PT0M",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(reminder.title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.join("\r\n")}\r\n`;
}

/**
 * Generates a one-click Google Calendar event link with optional recurrence rule.
 */
export function buildGoogleCalendarLink(
  reminder: StudyReminder,
  siteOrigin = "https://nejatpro.com",
  prayerTimings?: PrayerTimingsMap | null
): string {
  const startDate =
    getNextReminderDate({ ...reminder, enabled: true }, new Date(), prayerTimings) ||
    new Date();
  const endDate = new Date(startDate.getTime() + 20 * 60 * 1000);
  const fullUrl = `${siteOrigin.replace(/\/$/, "")}${
    reminder.targetPath.startsWith("/") ? reminder.targetPath : `/${reminder.targetPath}`
  }`;
  const prayerHint = formatPrayerRelationLabel(reminder, "en");
  const details = [prayerHint ? `Schedule: ${prayerHint}` : "", reminder.note, fullUrl]
    .filter(Boolean)
    .join("\n\n");
  const rrule = buildRrule(reminder);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Nejat Pro: ${reminder.title}`,
    dates: `${formatIcsLocalDateTime(startDate)}/${formatIcsLocalDateTime(endDate)}`,
    details,
  });
  if (rrule) {
    params.set("recur", `RRULE:${rrule}`);
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
