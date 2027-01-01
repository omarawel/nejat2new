"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StudyCalendarScheduler } from "@/components/reminders/study-calendar-scheduler";
import { useLanguage } from "@/components/language-provider";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "@/lib/firebase";
import { onSnapshot, collection } from "firebase/firestore";
import {
  disableTopicSubscription,
  isIosNonStandalone,
  registerPrayerServiceWorker,
  resolveVapidPublicKey,
  saveTopicSubscription,
  sendTestReminderNotification,
  syncRealtimePushScheduleToServer,
  updateTopicScheduleTime,
} from "@/lib/prayer-notifications";

interface ReminderDefinition {
  key: string;
  title: string;
  description: string;
  defaultTime: string;
  url: string;
}

const content: Record<
  "de" | "en",
  {
    title: string;
    description: string;
    toastEnabled: string;
    toastDisabled: string;
    toastTimeSaved: string;
    toastError: string;
    notificationPermissionNeeded: string;
    pleaseAllowNotifications: string;
    setTime: string;
    loginRequiredHint: string;
    signIn: string;
    iosPwaHint: string;
    vapidMissingHint: string;
    backgroundInfo: string;
    testButton: string;
    testSent: string;
    testError: string;
    pushSectionTitle: string;
    reminders: ReminderDefinition[];
  }
> = {
  de: {
    title: "Islamische Erinnerungen & Lernkalender",
    description:
      "Plane deine eigenen Koran-, Hadith- & Hisnul-Muslim-Zeiten im Kalender oder aktiviere automatische Push-Themen.",
    toastEnabled: "Erinnerung aktiviert",
    toastDisabled: "Erinnerung deaktiviert",
    toastTimeSaved: "Uhrzeit gespeichert",
    toastError: "Fehler beim Einrichten der Erinnerung.",
    notificationPermissionNeeded: "Benachrichtigungsberechtigung erforderlich",
    pleaseAllowNotifications:
      "Bitte erlaube Benachrichtigungen in den Browser-Einstellungen.",
    setTime: "Uhrzeit festlegen",
    loginRequiredHint:
      "Melde dich an, um Push-Erinnerungen zu speichern und auch bei geschlossener App zu erhalten.",
    signIn: "Anmelden",
    iosPwaHint:
      "iPhone/iPad: Tippe auf „Teilen“ → „Zum Home-Bildschirm“, damit Hintergrund-Push-Benachrichtigungen funktionieren.",
    vapidMissingHint:
      "Push-Schlüssel (VAPID) sind noch nicht eingerichtet. Ein Administrator kann diese unter Admin → API-Schlüssel mit einem Klick generieren.",
    backgroundInfo:
      "Aktive Erinnerungen bleiben dauerhaft aktiv und werden auch dann zugestellt, wenn du die App geschlossen hast – bis du sie hier deaktivierst.",
    testButton: "Push testen",
    testSent: "Test-Benachrichtigung gesendet!",
    testError:
      "Test-Benachrichtigung konnte nicht gesendet werden. Bitte Berechtigung prüfen.",
    pushSectionTitle: "Automatische Push-Themen (Hintergrund)",
    reminders: [
      {
        key: "verse_of_day",
        title: "Vers des Tages",
        description:
          "Erhalte jeden Tag einen inspirierenden Vers aus dem Heiligen Koran.",
        defaultTime: "08:00",
        url: "/verse-of-the-day",
      },
      {
        key: "hadith_of_day",
        title: "Hadith des Tages",
        description:
          "Eine tägliche Lehre aus dem Leben und den Aussprüchen des Propheten Muhammad (ﷺ).",
        defaultTime: "12:30",
        url: "/hadith-of-the-day",
      },
      {
        key: "morning_dhikr",
        title: "Morgen-Dhikr",
        description:
          "Eine Erinnerung, deinen Tag mit dem Gedenken an Allah zu beginnen.",
        defaultTime: "07:00",
        url: "/dhikr",
      },
      {
        key: "evening_dhikr",
        title: "Abend-Dhikr",
        description:
          "Eine Erinnerung, deinen Tag mit dem Gedenken an Allah zu beenden.",
        defaultTime: "18:00",
        url: "/dhikr",
      },
      {
        key: "fasting_mondays_thursdays",
        title: "Fasten am Montag & Donnerstag",
        description:
          "Werde am Vorabend (Sonntag & Mittwoch) an das freiwillige Fasten erinnert.",
        defaultTime: "20:00",
        url: "/ramadan-fasting",
      },
      {
        key: "surah_kahf_friday",
        title: "Sura Al-Kahf am Freitag",
        description:
          "Eine wöchentliche Erinnerung, die Sura Al-Kahf am Freitag zu rezitieren.",
        defaultTime: "09:30",
        url: "/quran",
      },
      {
        key: "daily_learning",
        title: "Tägliche Lern-Session",
        description:
          "Eine Erinnerung, sich Zeit für das Studium des Islam zu nehmen.",
        defaultTime: "19:00",
        url: "/islamic-education",
      },
      {
        key: "jummah_prep",
        title: "Jumu'ah-Vorbereitung",
        description:
          "Erinnerung an Ghusl, Parfüm und den frühen Gang zur Moschee am Freitag.",
        defaultTime: "10:30",
        url: "/jummah",
      },
    ],
  },
  en: {
    title: "Islamic Reminders & Study Calendar",
    description:
      "Schedule your personal Quran, Hadith & Hisnul Muslim reading times on the calendar or enable automatic background push topics.",
    toastEnabled: "Reminder enabled",
    toastDisabled: "Reminder disabled",
    toastTimeSaved: "Time saved",
    toastError: "Error setting up reminder.",
    notificationPermissionNeeded: "Notification Permission Needed",
    pleaseAllowNotifications:
      "Please allow notifications in your browser settings to use this feature.",
    setTime: "Set time",
    loginRequiredHint:
      "Sign in to save push reminders and receive them even when the app is closed.",
    signIn: "Sign in",
    iosPwaHint:
      "iPhone/iPad: Tap Share → Add to Home Screen so background push notifications can be delivered.",
    vapidMissingHint:
      "Push keys (VAPID) are not configured yet. An admin can generate them with one click under Admin → API Keys.",
    backgroundInfo:
      "Enabled reminders stay active indefinitely and arrive even when you are not using the app — until you turn them off here.",
    testButton: "Test Push",
    testSent: "Test notification sent!",
    testError:
      "Could not send test notification. Please check browser notification permissions.",
    pushSectionTitle: "Automatic Background Push Topics",
    reminders: [
      {
        key: "verse_of_day",
        title: "Verse of the Day",
        description:
          "Receive an inspiring verse from the Holy Quran every day.",
        defaultTime: "08:00",
        url: "/verse-of-the-day",
      },
      {
        key: "hadith_of_day",
        title: "Hadith of the Day",
        description:
          "A daily teaching from the life and sayings of the Prophet Muhammad (ﷺ).",
        defaultTime: "12:30",
        url: "/hadith-of-the-day",
      },
      {
        key: "morning_dhikr",
        title: "Morning Dhikr",
        description:
          "A reminder to start your day with the remembrance of Allah.",
        defaultTime: "07:00",
        url: "/dhikr",
      },
      {
        key: "evening_dhikr",
        title: "Evening Dhikr",
        description:
          "A reminder to end your day with the remembrance of Allah.",
        defaultTime: "18:00",
        url: "/dhikr",
      },
      {
        key: "fasting_mondays_thursdays",
        title: "Fasting on Mondays & Thursdays",
        description:
          "Get reminded on Sunday & Wednesday evening about the Sunnah voluntary fast.",
        defaultTime: "20:00",
        url: "/ramadan-fasting",
      },
      {
        key: "surah_kahf_friday",
        title: "Surah Al-Kahf on Friday",
        description:
          "A weekly reminder to recite Surah Al-Kahf on Friday.",
        defaultTime: "09:30",
        url: "/quran",
      },
      {
        key: "daily_learning",
        title: "Daily Study Session",
        description:
          "A reminder to set aside time for Islamic studies.",
        defaultTime: "19:00",
        url: "/islamic-education",
      },
      {
        key: "jummah_prep",
        title: "Jumu'ah Preparation",
        description:
          "Reminder for Ghusl, perfume, and going early to the mosque on Friday.",
        defaultTime: "10:30",
        url: "/jummah",
      },
    ],
  },
};

export default function RemindersPage() {
  const { language } = useLanguage();
  const langKey = language === "en" ? "en" : "de";
  const c = content[langKey];
  const { toast } = useToast();
  const [user] = useAuthState(auth);

  const [subscriptions, setSubscriptions] = useState<Record<string, boolean>>({});
  const [times, setTimes] = useState<Record<string, string>>(() => {
    const defaults: Record<string, string> = {};
    for (const r of content.de.reminders) {
      defaults[r.key] = r.defaultTime;
    }
    return defaults;
  });
  const [busyTopic, setBusyTopic] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [vapidKey, setVapidKey] = useState<string | null>(null);
  const [vapidChecked, setVapidChecked] = useState(false);
  const [iosNeedsPwa, setIosNeedsPwa] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  useEffect(() => {
    setIosNeedsPwa(isIosNonStandalone());
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermissionDenied(Notification.permission === "denied");
    }

    registerPrayerServiceWorker().catch(() => {});

    resolveVapidPublicKey()
      .then((key) => setVapidKey(key))
      .finally(() => setVapidChecked(true));

    if (!user) {
      setSubscriptions({});
      return;
    }

    const subsRef = collection(db, "users", user.uid, "subscriptionsByTopic");
    const unsubscribe = onSnapshot(
      subsRef,
      (snapshot) => {
        const activeSubs: Record<string, boolean> = {};
        const savedTimes: Record<string, string> = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (data?.enabled !== false) {
            activeSubs[docSnap.id] = true;
          }
          if (typeof data?.time === "string" && /^\d{2}:\d{2}$/.test(data.time)) {
            savedTimes[docSnap.id] = data.time;
          }
        });
        setSubscriptions(activeSubs);
        if (Object.keys(savedTimes).length > 0) {
          setTimes((prev) => ({ ...prev, ...savedTimes }));
        }
      },
      (error) => {
        if (auth.currentUser?.uid === user.uid) {
          console.error("Error listening to reminder subscriptions:", error);
        }
      }
    );
    return () => unsubscribe();
  }, [user]);

  const handleSubscriptionChange = async (
    reminder: ReminderDefinition,
    checked: boolean
  ) => {
    if (!user) {
      toast({
        title: c.loginRequiredHint,
        variant: "destructive",
      });
      return;
    }

    if (iosNeedsPwa) {
      toast({ title: c.iosPwaHint, variant: "destructive" });
      return;
    }

    if (
      typeof window === "undefined" ||
      !("Notification" in window) ||
      !("serviceWorker" in navigator)
    ) {
      toast({ title: c.toastError, variant: "destructive" });
      return;
    }

    if (checked) {
      if (Notification.permission === "denied") {
        setPermissionDenied(true);
        toast({
          title: c.notificationPermissionNeeded,
          description: c.pleaseAllowNotifications,
          variant: "destructive",
        });
        return;
      }

      if (Notification.permission === "default") {
        const permission = await Notification.requestPermission();
        setPermissionDenied(permission === "denied");
        if (permission !== "granted") {
          toast({
            title: c.notificationPermissionNeeded,
            description: c.pleaseAllowNotifications,
            variant: "destructive",
          });
          return;
        }
      }
    }

    setBusyTopic(reminder.key);
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Berlin";
      if (checked) {
        const chosenTime = times[reminder.key] || reminder.defaultTime;
        const result = await saveTopicSubscription(user.uid, reminder.key, {
          time: chosenTime,
          timezone: tz,
          language: langKey,
        });

        if (result.webPushRegistered) {
          setSubscriptions((prev) => ({ ...prev, [reminder.key]: true }));
          await syncRealtimePushScheduleToServer({
            subscription: result.subscription,
            reminders: [
              {
                topic: reminder.key,
                enabled: true,
                time: chosenTime,
                timezone: tz,
                language: langKey,
              },
            ],
            language: langKey,
          });
          void sendTestReminderNotification(
            langKey,
            reminder.key,
            `Nejat Pro • ${reminder.title}`,
            langKey === "de"
              ? `Aktiviert für ${chosenTime} Uhr – wird ab sofort automatisch in Echtzeit zugestellt.`
              : `Enabled for ${chosenTime} — will now be delivered automatically in real time.`,
            reminder.url
          );
          toast({
            title: c.toastEnabled,
            description: `${reminder.title} (${chosenTime})`,
          });
        } else if (result.reason === "no_vapid") {
          toast({ title: c.vapidMissingHint, variant: "destructive" });
        } else if (result.reason === "ios_needs_pwa") {
          toast({ title: c.iosPwaHint, variant: "destructive" });
        } else {
          toast({ title: c.toastError, variant: "destructive" });
        }
      } else {
        const ok = await disableTopicSubscription(user.uid, reminder.key);
        if (ok) {
          setSubscriptions((prev) => ({ ...prev, [reminder.key]: false }));
          await syncRealtimePushScheduleToServer({
            reminders: [
              {
                topic: reminder.key,
                enabled: false,
                time: times[reminder.key] || reminder.defaultTime,
                timezone: tz,
                language: langKey,
              },
            ],
            language: langKey,
          });
          toast({ title: c.toastDisabled, description: reminder.title });
        } else {
          toast({ title: c.toastError, variant: "destructive" });
        }
      }
    } finally {
      setBusyTopic(null);
    }
  };

  const handleTimeChange = async (
    reminder: ReminderDefinition,
    nextTime: string
  ) => {
    setTimes((prev) => ({ ...prev, [reminder.key]: nextTime }));
    if (!user || !subscriptions[reminder.key]) return;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Berlin";
    const saved = await updateTopicScheduleTime(
      user.uid,
      reminder.key,
      nextTime,
      langKey
    );
    if (saved) {
      await syncRealtimePushScheduleToServer({
        reminders: [
          {
            topic: reminder.key,
            enabled: true,
            time: nextTime,
            timezone: tz,
            language: langKey,
          },
        ],
        language: langKey,
      });
      toast({
        title: c.toastTimeSaved,
        description: `${reminder.title} · ${nextTime}`,
      });
    }
  };

  const handleTestReminder = async () => {
    setIsTesting(true);
    try {
      const res = await sendTestReminderNotification(
        langKey,
        "verse_of_day",
        langKey === "de" ? "Nejat Pro • Erinnerungstest" : "Nejat Pro • Reminder Test",
        langKey === "de"
          ? "Hintergrund-Benachrichtigungen für deine islamischen Erinnerungen sind aktiv."
          : "Background push notifications for your Islamic reminders are active.",
        "/reminders"
      );
      if (res.ok) {
        toast({ title: c.testSent });
      } else if (res.reason === "ios_needs_pwa") {
        toast({ title: c.iosPwaHint, variant: "destructive" });
      } else if (res.reason === "denied") {
        setPermissionDenied(true);
        toast({
          title: c.notificationPermissionNeeded,
          description: c.pleaseAllowNotifications,
          variant: "destructive",
        });
      } else {
        toast({ title: c.testError, variant: "destructive" });
      }
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 max-w-6xl space-y-5 sm:space-y-6">
      <header className="text-center">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary">
          {c.title}
        </h1>
        <p className="text-muted-foreground mt-2 text-base sm:text-lg max-w-2xl mx-auto">
          {c.description}
        </p>
      </header>

      <Suspense fallback={null}>
        <StudyCalendarScheduler />
      </Suspense>

      <section className="max-w-3xl mx-auto space-y-4 pt-6 border-t border-border/70">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          {c.pushSectionTitle}
        </h2>
        {!user && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
            <span>{c.loginRequiredHint}</span>
            <Button asChild size="sm" variant="outline">
              <Link href="/login">{c.signIn}</Link>
            </Button>
          </div>
        )}

        {iosNeedsPwa && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
            {c.iosPwaHint}
          </div>
        )}

        {permissionDenied && (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {c.pleaseAllowNotifications}
          </div>
        )}

        {vapidChecked && !vapidKey && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
            {c.vapidMissingHint}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
          <p className="text-xs sm:text-sm text-muted-foreground">
            {c.backgroundInfo}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleTestReminder}
            disabled={isTesting}
            className="shrink-0 self-end sm:self-center"
          >
            {isTesting && <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />}
            {c.testButton}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 pt-2">
          {c.reminders.map((reminder) => {
            const isEnabled = !!subscriptions[reminder.key];
            const isBusy = busyTopic === reminder.key;
            const timeVal = times[reminder.key] || reminder.defaultTime;

            return (
              <Card key={reminder.key}>
                <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex-grow space-y-1">
                    <Label
                      htmlFor={reminder.key}
                      className="text-base sm:text-lg font-semibold cursor-pointer block"
                    >
                      {reminder.title}
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      {reminder.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                    <Input
                      type="time"
                      value={timeVal}
                      onChange={(e) =>
                        void handleTimeChange(reminder, e.target.value)
                      }
                      className="w-32"
                      aria-label={c.setTime}
                      disabled={!user}
                    />
                    {isBusy && (
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    )}
                    <Switch
                      id={reminder.key}
                      checked={isEnabled}
                      onCheckedChange={(checked) =>
                        void handleSubscriptionChange(reminder, checked)
                      }
                      aria-label={
                        langKey === "de"
                          ? `${reminder.title} umschalten`
                          : `Toggle ${reminder.title} reminders`
                      }
                      disabled={!user || !vapidKey || isBusy}
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
