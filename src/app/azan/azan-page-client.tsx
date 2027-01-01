"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Pause, Play, Square } from "lucide-react";
import { useAuthState } from "react-firebase-hooks/auth";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/components/language-provider";
import { useToast } from "@/hooks/use-toast";
import { textToSpeech } from "@/ai/flows/text-to-speech";
import { auth } from "@/lib/firebase";
import { canAccessFeature } from "@/lib/user-usage";
import {
  DEFAULT_LOCATION_SETTINGS,
  DEFAULT_PRAYER_SETTINGS,
  MUEZZIN_OPTIONS,
  PRAYER_KEYS,
  disableTopicSubscription,
  enableWebPushIfConfigured,
  fetchDailyPrayerTimings,
  getAzanPlaybackState,
  getMuezzinById,
  getNextPrayerInfo,
  isIosNonStandalone,
  playAzanAudio,
  savePrayerLocation,
  savePrayerSettings,
  sendTestPrayerNotification,
  stopAzanAudio,
  subscribeAzanPlayback,
  subscribeToPrayerLocation,
  subscribeToPrayerSettings,
  unlockAzanAudio,
  type AzanPlaybackState,
  type DailyPrayerTimings,
  type PrayerKey,
  type PrayerLocationSettings,
  type PrayerNotificationSettings,
} from "@/lib/prayer-notifications";

type LearnTab = "words" | "iqamah" | "dua" | "info";

const content = {
  de: {
    pageTitle: "Der Gebetsruf",
    pageSubtitle: "Azan & Push-Benachrichtigungen für alle 5 Gebete",
    memorize: "Lernen",
    historyTitle: "Geschichte & Bedeutung",
    historyContent:
      "Der Azan wurde im ersten Jahr nach der Hidschra (Auswanderung nach Medina) durch einen wahren Traum des Gefährten Abdullah ibn Zayd (ra) eingeführt. Der erste Muezzin des Islam war Bilal ibn Rabah (ra), der vom Propheten (ﷺ) für seine klangvolle Stimme ausgewählt wurde.",
    etiquetteTitle: "Antwort während des Azan",
    etiquetteContent:
      "Es ist Sunnah, dem Muezzin aufmerksam zuzuhören und seine Worte zu wiederholen. Ausnahme:",
    etiquettePhrase: {
      when: "Bei 'Hayya 'ala s-Salah' oder 'Hayya 'ala l-Falah' antwortet man:",
      arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ",
      transliteration: "La hawla wa la quwwata illa billah",
      meaning: "Es gibt keine Macht noch Kraft außer bei Allah.",
    },
    tabWords: "Azan-Worte",
    tabIqamah: "Iqamah",
    tabDua: "Bittgebet",
    tabInfo: "Wissen",
    enableNotifications: "Push-Alarme",
    activeLabel: "Aktiv",
    inactiveLabel: "Aus",
    chooseMuezzin: "Muezzin",
    selectedMark: "Gewählt",
    previewPlay: "Anhören",
    previewStop: "Stopp",
    stopAzan: "Azan stoppen",
    choosePrayers: "Gebete & Zeiten",
    locationLabel: "Standort",
    detectGps: "GPS",
    cityPlaceholder: "Stadt (z. B. Berlin, DE)",
    searchCity: "OK",
    nextPrayer: "Nächstes Gebet",
    inTime: "in",
    leadTimeLabel: "Erinnerung",
    leadExact: "Pünktlich",
    lead5: "5 Min. vorher",
    lead10: "10 Min. vorher",
    lead15: "15 Min. vorher",
    soundLabel: "Azan-Ton",
    testButton: "Push testen",
    bgTestButton: "10s Hintergrund-Test",
    bgTestRunning: "Läuft… App schließen",
    bgTestStartedTitle: "Hintergrund-Test gestartet (10 Sek.)",
    bgTestStartedDesc: "Minimiere oder schließe die PWA jetzt – der Server sendet in 10 Sekunden einen echten Push.",
    bgTestFailed: "Server-Push konnte nicht zugestellt werden. Bitte Push-Alarme aus- und wieder einschalten.",
    testSent: "Azan-Push gesendet!",
    testSentWebPush: "Echter Server-Web-Push erfolgreich zugestellt.",
    testSentLocal: "Nur lokal zugestellt (Gerät noch nicht beim Push-Server registriert).",
    permGranted: "Berechtigung aktiv",
    permDefault: "Berechtigung beim Aktivieren",
    permDenied: "Im Browser blockiert – bitte in den Website-Einstellungen erlauben.",
    unsupported: "Browser unterstützt keine Push-Benachrichtigungen.",
    iosPwaHint: "iPhone/iPad: Tippe auf „Teilen“ → „Zum Home-Bildschirm“ für Push-Alarme.",
    testError: "Push konnte nicht zugestellt werden. Bitte System-/Browser-Einstellungen prüfen.",
    locationSaved: "Standort aktualisiert",
    locationNotFound: "Stadt nicht gefunden (z. B. 'Köln, Germany').",
    gpsError: "GPS-Standort konnte nicht ermittelt werden. Bitte gib deine Stadt manuell ein.",
    audioError: "Audio konnte derzeit nicht geladen werden. Bitte versuche es später erneut.",
    words: [
      { id: "azan-1", arabic: "ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar (4x)", meaning: "Allah ist der Größte" },
      { id: "azan-2", arabic: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "Ashhadu an la ilaha illallah (2x)", meaning: "Ich bezeuge, dass es keine Gottheit außer Allah gibt" },
      { id: "azan-3", arabic: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ ٱللَّٰهِ", transliteration: "Ashhadu anna Muhammadan Rasulullah (2x)", meaning: "Ich bezeuge, dass Muhammad der Gesandte Allahs ist" },
      { id: "azan-4", arabic: "حَيَّ عَلَى ٱلصَّلَاةِ", transliteration: "Hayya 'ala s-Salah (2x)", meaning: "Eilt zum Gebet" },
      { id: "azan-5", arabic: "حَيَّ عَلَى ٱلْفَلَاحِ", transliteration: "Hayya 'ala l-Falah (2x)", meaning: "Eilt zum Erfolg" },
      { id: "azan-6", arabic: "ٱلصَّلَاةُ خَيْرٌ مِنَ ٱلنَّوْمِ", transliteration: "As-salatu khayrun minan-nawm (2x, Fajr)", meaning: "Das Gebet ist besser als der Schlaf" },
      { id: "azan-7", arabic: "ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar (2x)", meaning: "Allah ist der Größte" },
      { id: "azan-8", arabic: "لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "La ilaha illallah (1x)", meaning: "Es gibt keine Gottheit außer Allah" },
    ],
    iqamahContent: "Der zweite Gebetsruf unmittelbar vor Beginn des Gemeinschaftsgebets.",
    iqamahWords: [
      { id: "iqamah-1", arabic: "ٱللَّٰهُ أَكْبَرُ، ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar, Allahu Akbar", meaning: "Allah ist der Größte, Allah ist der Größte" },
      { id: "iqamah-2", arabic: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "Ashhadu an la ilaha illallah", meaning: "Ich bezeuge, dass es keine Gottheit außer Allah gibt" },
      { id: "iqamah-3", arabic: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ ٱللَّٰهِ", transliteration: "Ashhadu anna Muhammadan Rasulullah", meaning: "Ich bezeuge, dass Muhammad der Gesandte Allahs ist" },
      { id: "iqamah-4", arabic: "حَيَّ عَلَى ٱلصَّلَاةِ", transliteration: "Hayya 'ala s-Salah", meaning: "Eilt zum Gebet" },
      { id: "iqamah-5", arabic: "حَيَّ عَلَى ٱلْفَلَاحِ", transliteration: "Hayya 'ala l-Falah", meaning: "Eilt zum Erfolg" },
      { id: "iqamah-6", arabic: "قَدْ قَامَتِ ٱلصَّلَاةُ، قَدْ قَامَتِ ٱلصَّلَاةُ", transliteration: "Qad qamatis-Salah (2x)", meaning: "Das Gebet hat begonnen" },
      { id: "iqamah-7", arabic: "ٱللَّٰهُ أَكْبَرُ، ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar, Allahu Akbar", meaning: "Allah ist der Größte, Allah ist der Größte" },
      { id: "iqamah-8", arabic: "لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "La ilaha illallah", meaning: "Es gibt keine Gottheit außer Allah" },
    ],
    duaContent: "Nach dem Gebetsruf Segenswünsche auf den Propheten (ﷺ) sprechen und dieses Dua rezitieren:",
    dua: {
      id: "dua-azan",
      arabic:
        "اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ",
      transliteration:
        "Allahumma Rabba hadhihi-d-da'wat-it-tammah, was-salat-il-qa'imah, ati Muhammadan-il-wasilata wal-fadilah, wab'ath-hu maqaman mahmudan-il-ladhi wa'adtah.",
      meaning:
        "O Allah, Herr dieses vollkommenen Rufes und des bevorstehenden Gebets, gewähre Muhammad die Wasilah und die Fadhilah und erhebe ihn zu dem gepriesenen Rang, den Du ihm versprochen hast.",
    },
    proFeature: "Pro-Funktion",
    upgradeButton: "Jetzt upgraden",
    loginRequired: "Anmeldung erforderlich",
    notificationsUpdated: "Einstellungen gespeichert",
    muezzinUpdated: "Muezzin gespeichert",
    guestSyncNote: "Hintergrund-Push auch ohne Konto aktiv",
    backgroundPushReady: "Hintergrund-Push aktiv – Azan-Alarme kommen auch außerhalb der geschlossenen App an.",
    backgroundPushError: "Gerät konnte noch nicht mit dem Push-Server synchronisiert werden.",
    retrySync: "Neu verbinden",
    backgroundPushNoVapid: "Hinweis: Server-VAPID-Schlüssel sind noch nicht eingerichtet (Admin → API-Schlüssel). Solange die App offen ist, funktionieren lokale Alarme.",
    signInNow: "Anmelden",
  },
  en: {
    pageTitle: "The Call to Prayer",
    pageSubtitle: "Adhan & push notifications for the 5 daily prayers",
    memorize: "Memorize",
    historyTitle: "History & Significance",
    historyContent:
      "The Adhan was instituted in the first year after the Hijra through a true dream of Abdullah ibn Zayd (ra). Bilal ibn Rabah (ra) was chosen by the Prophet (ﷺ) as the first Muezzin of Islam for his resonant voice.",
    etiquetteTitle: "Response During Adhan",
    etiquetteContent:
      "It is Sunnah to listen attentively and repeat the Muezzin's words. Exception:",
    etiquettePhrase: {
      when: "When hearing 'Hayya 'ala s-Salah' or 'Hayya 'ala l-Falah', respond:",
      arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ",
      transliteration: "La hawla wa la quwwata illa billah",
      meaning: "There is no power and no strength except with Allah.",
    },
    tabWords: "Adhan",
    tabIqamah: "Iqamah",
    tabDua: "Dua",
    tabInfo: "Guide",
    enableNotifications: "Push Alerts",
    activeLabel: "On",
    inactiveLabel: "Off",
    chooseMuezzin: "Muezzin",
    selectedMark: "Active",
    previewPlay: "Play",
    previewStop: "Stop",
    stopAzan: "Stop Adhan",
    choosePrayers: "Prayers & Times",
    locationLabel: "Location",
    detectGps: "GPS",
    cityPlaceholder: "City (e.g. London, UK)",
    searchCity: "Apply",
    nextPrayer: "Next Prayer",
    inTime: "in",
    leadTimeLabel: "Timing",
    leadExact: "On time",
    lead5: "5m before",
    lead10: "10m before",
    lead15: "15m before",
    soundLabel: "Adhan sound",
    testButton: "Test Push",
    bgTestButton: "10s Background Test",
    bgTestRunning: "Running… close app",
    bgTestStartedTitle: "Background test started (10s)",
    bgTestStartedDesc: "Minimize or close the PWA now — the server will deliver a real push in 10 seconds.",
    bgTestFailed: "Could not deliver server push. Please toggle Push Alerts off and back on.",
    testSent: "Adhan push sent!",
    testSentWebPush: "Delivered via real server Web Push.",
    testSentLocal: "Delivered locally only (device not yet registered with push server).",
    permGranted: "Permission granted",
    permDefault: "Permission asked on enable",
    permDenied: "Blocked in browser – please allow notifications in site settings.",
    unsupported: "Your browser does not support push notifications.",
    iosPwaHint: "iPhone/iPad: Tap Share → Add to Home Screen to enable push alerts.",
    testError: "Could not deliver push alert. Please check browser or OS settings.",
    locationSaved: "Location updated",
    locationNotFound: "City not found (try 'London, UK').",
    gpsError: "Could not detect GPS location. Please enter your city manually.",
    audioError: "Could not load audio right now. Please try again shortly.",
    words: [
      { id: "azan-1", arabic: "ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar (4x)", meaning: "Allah is the Greatest" },
      { id: "azan-2", arabic: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "Ashhadu an la ilaha illallah (2x)", meaning: "I bear witness that there is no deity but Allah" },
      { id: "azan-3", arabic: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ ٱللَّٰهِ", transliteration: "Ashhadu anna Muhammadan Rasulullah (2x)", meaning: "I bear witness that Muhammad is the Messenger of Allah" },
      { id: "azan-4", arabic: "حَيَّ عَلَى ٱلصَّلَاةِ", transliteration: "Hayya 'ala s-Salah (2x)", meaning: "Hasten to the prayer" },
      { id: "azan-5", arabic: "حَيَّ عَلَى ٱلْفَلَاحِ", transliteration: "Hayya 'ala l-Falah (2x)", meaning: "Hasten to success" },
      { id: "azan-6", arabic: "ٱلصَّلَاةُ خَيْرٌ مِنَ ٱلنَّوْمِ", transliteration: "As-salatu khayrun minan-nawm (2x, Fajr)", meaning: "Prayer is better than sleep" },
      { id: "azan-7", arabic: "ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar (2x)", meaning: "Allah is the Greatest" },
      { id: "azan-8", arabic: "لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "La ilaha illallah (1x)", meaning: "There is no deity but Allah" },
    ],
    iqamahContent: "The second call recited immediately before congregational prayer begins.",
    iqamahWords: [
      { id: "iqamah-1", arabic: "ٱللَّٰهُ أَكْبَرُ، ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar, Allahu Akbar", meaning: "Allah is the Greatest, Allah is the Greatest" },
      { id: "iqamah-2", arabic: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "Ashhadu an la ilaha illallah", meaning: "I bear witness that there is no deity but Allah" },
      { id: "iqamah-3", arabic: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ ٱللَّٰهِ", transliteration: "Ashhadu anna Muhammadan Rasulullah", meaning: "I bear witness that Muhammad is the Messenger of Allah" },
      { id: "iqamah-4", arabic: "حَيَّ عَلَى ٱلصَّلَاةِ", transliteration: "Hayya 'ala s-Salah", meaning: "Hasten to the prayer" },
      { id: "iqamah-5", arabic: "حَيَّ عَلَى ٱلْفَلَاحِ", transliteration: "Hayya 'ala l-Falah", meaning: "Hasten to success" },
      { id: "iqamah-6", arabic: "قَدْ قَامَتِ ٱلصَّلَاةُ، قَدْ قَامَتِ ٱلصَّلَاةُ", transliteration: "Qad qamatis-Salah (2x)", meaning: "The prayer has begun" },
      { id: "iqamah-7", arabic: "ٱللَّٰهُ أَكْبَرُ، ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar, Allahu Akbar", meaning: "Allah is the Greatest, Allah is the Greatest" },
      { id: "iqamah-8", arabic: "لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "La ilaha illallah", meaning: "There is no deity but Allah" },
    ],
    duaContent: "After the Adhan finishes, send blessings on the Prophet (ﷺ) and recite this Dua:",
    dua: {
      id: "dua-azan",
      arabic:
        "اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ",
      transliteration:
        "Allahumma Rabba hadhihi-d-da'wat-it-tammah, was-salat-il-qa'imah, ati Muhammadan-il-wasilata wal-fadilah, wab'ath-hu maqaman mahmudan-il-ladhi wa'adtah.",
      meaning:
        "O Allah, Lord of this perfect call and the prayer to be offered, grant Muhammad the Wasilah and Fadhilah and raise him to the praiseworthy station that You have promised him.",
    },
    proFeature: "Pro Feature",
    upgradeButton: "Upgrade Now",
    loginRequired: "Login Required",
    notificationsUpdated: "Settings saved",
    muezzinUpdated: "Muezzin saved",
    guestSyncNote: "Background push works without sign-in too",
    backgroundPushReady: "Background push active — Adhan alerts arrive even outside the closed app.",
    backgroundPushError: "Device could not sync with the push server yet.",
    retrySync: "Reconnect",
    backgroundPushNoVapid: "Note: Server VAPID keys are not configured yet (Admin → API Keys). Local alerts still work while the app is open.",
    signInNow: "Sign in",
  },
};

function formatCountdown(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export default function AzanPageClient() {
  const { language } = useLanguage();
  const langKey = language === "en" ? "en" : "de";
  const c = content[langKey];
  const { toast } = useToast();

  const [user, authLoading] = useAuthState(auth);
  const [hasAccess, setHasAccess] = useState(false);

  const [settings, setSettings] = useState<PrayerNotificationSettings>(DEFAULT_PRAYER_SETTINGS);
  const [location, setLocation] = useState<PrayerLocationSettings>(DEFAULT_LOCATION_SETTINGS);
  const [timings, setTimings] = useState<DailyPrayerTimings | null>(null);
  const [cityQuery, setCityQuery] = useState("");
  const [isUpdatingLocation, setIsUpdatingLocation] = useState(false);
  const [isProcessingNotifs, setIsProcessingNotifs] = useState(false);
  const [isTestingBgPush, setIsTestingBgPush] = useState(false);
  const [pushBgStatus, setPushBgStatus] = useState<
    "idle" | "ready" | "no_vapid" | "error"
  >("idle");
  const [permissionState, setPermissionState] = useState<
    NotificationPermission | "unsupported" | "ios_pwa"
  >("default");
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [learnTab, setLearnTab] = useState<LearnTab>("words");

  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [loadingAudio, setLoadingAudio] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [azanPlayback, setAzanPlayback] = useState<AzanPlaybackState>(getAzanPlaybackState);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (isIosNonStandalone()) {
        setPermissionState("ios_pwa");
      } else {
        setPermissionState("Notification" in window ? Notification.permission : "unsupported");
      }
    }
    const unsubPlayback = subscribeAzanPlayback(setAzanPlayback);
    const tickTimer = setInterval(() => setNowTick(Date.now()), 30000);
    return () => {
      unsubPlayback();
      clearInterval(tickTimer);
    };
  }, []);

  useEffect(() => {
    if (!authLoading) {
      canAccessFeature(user?.uid || null, "text_to_speech").then(setHasAccess);
    }

    const unsubSettings = subscribeToPrayerSettings(user?.uid, setSettings);
    const unsubLocation = subscribeToPrayerLocation(user?.uid, setLocation);
    return () => {
      unsubSettings();
      unsubLocation();
    };
  }, [user?.uid, authLoading]);

  // Ensure server-side background Web Push registration is verified whenever alerts are active (for both signed-in and guest PWA users)
  useEffect(() => {
    if (!settings.notificationsEnabled || permissionState !== "granted") {
      if (!settings.notificationsEnabled) {
        setPushBgStatus("idle");
      }
      return;
    }
    let cancelled = false;
    enableWebPushIfConfigured(user?.uid, langKey).then((regRes) => {
      if (cancelled) return;
      if (regRes.webPushRegistered) {
        setPushBgStatus("ready");
      } else if (regRes.reason === "no_vapid") {
        setPushBgStatus("no_vapid");
      } else {
        setPushBgStatus("error");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [settings.notificationsEnabled, permissionState, user?.uid, langKey]);

  useEffect(() => {
    let cancelled = false;
    fetchDailyPrayerTimings(location).then((res) => {
      if (!cancelled && res) setTimings(res);
    });
    return () => {
      cancelled = true;
    };
  }, [location]);

  const nextPrayer = useMemo(() => getNextPrayerInfo(timings, new Date(nowTick)), [timings, nowTick]);

  const handlePlayAudio = async (textToPlay: string, id: string) => {
    if (!user) {
      toast({
        title: c.loginRequired,
        variant: "destructive",
        description: (
          <Button asChild size="sm">
            <Link href="/login">{c.signInNow}</Link>
          </Button>
        ),
      });
      return;
    }
    if (!hasAccess) {
      toast({
        title: c.proFeature,
        variant: "destructive",
        description: (
          <Button asChild size="sm">
            <Link href="/subscribe">{c.upgradeButton}</Link>
          </Button>
        ),
      });
      return;
    }

    if (playingAudio === id) {
      audioRef.current?.pause();
      setPlayingAudio(null);
      return;
    }
    setLoadingAudio(id);
    setAudioUrl(null);
    setPlayingAudio(null);

    try {
      const result = await textToSpeech(textToPlay);
      setAudioUrl(result.audio);
      setPlayingAudio(id);
    } catch (err) {
      console.error("Failed to get audio", err);
      toast({ title: c.audioError, variant: "destructive" });
    } finally {
      setLoadingAudio(null);
    }
  };

  const handleMuezzinChange = async (val: string) => {
    unlockAzanAudio();
    const next = await savePrayerSettings(user?.uid, { muezzin: val });
    setSettings(next);
    const chosen = getMuezzinById(val);
    toast({ title: c.muezzinUpdated, description: chosen.name });
  };

  const handlePreviewMuezzin = async (muezzinId: string) => {
    unlockAzanAudio();
    if (
      azanPlayback.muezzinId === muezzinId &&
      (azanPlayback.isPlaying || azanPlayback.isLoading)
    ) {
      stopAzanAudio();
      return;
    }
    await playAzanAudio(muezzinId, { prayer: "Preview" });
  };

  const handlePrayerToggle = async (prayer: PrayerKey, checked: boolean) => {
    const next = await savePrayerSettings(user?.uid, {
      enabledPrayers: {
        ...settings.enabledPrayers,
        [prayer]: checked,
      },
    });
    setSettings(next);
    toast({ title: c.notificationsUpdated });
  };

  const handleLeadTimeChange = async (val: string) => {
    const next = await savePrayerSettings(user?.uid, {
      notifyMinutesBefore: Number(val),
    });
    setSettings(next);
    toast({ title: c.notificationsUpdated });
  };

  const handleSoundToggle = async (checked: boolean) => {
    const next = await savePrayerSettings(user?.uid, { soundEnabled: checked });
    setSettings(next);
    toast({ title: c.notificationsUpdated });
  };

  const toggleNotifications = async (checked: boolean) => {
    unlockAzanAudio();
    setIsProcessingNotifs(true);
    try {
      if (checked) {
        if (isIosNonStandalone()) {
          setPermissionState("ios_pwa");
          toast({ title: c.iosPwaHint, variant: "destructive" });
          return;
        }
        if (typeof window === "undefined" || !("Notification" in window)) {
          toast({ title: c.unsupported, variant: "destructive" });
          setPermissionState("unsupported");
          return;
        }
        let permission = Notification.permission;
        if (permission === "default") {
          permission = await Notification.requestPermission();
        }
        setPermissionState(permission);
        if (permission !== "granted") {
          toast({ title: c.permDenied, variant: "destructive" });
          return;
        }

        const [next, , pushRes] = await Promise.all([
          savePrayerSettings(user?.uid, {
            notificationsEnabled: true,
            language: langKey,
          }),
          savePrayerLocation(user?.uid, location),
          enableWebPushIfConfigured(user?.uid, langKey),
        ]);
        setSettings(next);

        if (pushRes.webPushRegistered) {
          setPushBgStatus("ready");
          toast({ title: c.notificationsUpdated, description: c.backgroundPushReady });
        } else if (pushRes.reason === "no_vapid") {
          setPushBgStatus("no_vapid");
          toast({ title: c.notificationsUpdated, description: c.backgroundPushNoVapid });
        } else {
          setPushBgStatus("error");
          toast({ title: c.notificationsUpdated, description: c.backgroundPushError });
        }
      } else {
        const [next] = await Promise.all([
          savePrayerSettings(user?.uid, {
            notificationsEnabled: false,
            language: langKey,
          }),
          disableTopicSubscription(user?.uid, "azan"),
        ]);
        setSettings(next);
        setPushBgStatus("idle");
        toast({ title: c.notificationsUpdated });
      }
    } finally {
      setIsProcessingNotifs(false);
    }
  };

  const handleDetectGps = () => {
    if (typeof window === "undefined" || !navigator.geolocation) return;
    setIsUpdatingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          let city = location.city;
          let country = location.country;
          const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || location.timezone;

          try {
            const locRes = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${langKey}`
            );
            if (locRes.ok) {
              const locData = await locRes.json();
              city = locData.city || locData.locality || city;
              country = locData.countryName || country;
            }
          } catch {
            // keep fallback city name
          }

          const updated = await savePrayerLocation(user?.uid, {
            latitude: lat,
            longitude: lon,
            city,
            country,
            timezone,
            method: location.method,
          });
          setLocation(updated);
          toast({ title: c.locationSaved, description: `${city}, ${country}` });
        } finally {
          setIsUpdatingLocation(false);
        }
      },
      () => {
        setIsUpdatingLocation(false);
        toast({ title: c.gpsError, variant: "destructive" });
      },
      { timeout: 6000 }
    );
  };

  const handleCitySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityQuery.trim()) return;
    setIsUpdatingLocation(true);
    try {
      const [cityPart, countryPart] = cityQuery.split(",").map((s) => s.trim());
      const res = await fetch(
        `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(cityPart)}&country=${encodeURIComponent(countryPart || "")}&method=${location.method}`
      );
      const data = await res.json();
      if (data?.code === 200 && data?.data?.meta) {
        const meta = data.data.meta;
        const updated = await savePrayerLocation(user?.uid, {
          latitude: Number(meta.latitude) || location.latitude,
          longitude: Number(meta.longitude) || location.longitude,
          city: cityPart,
          country: countryPart || "",
          timezone: meta.timezone || location.timezone,
          method: location.method,
        });
        setLocation(updated);
        setCityQuery("");
        toast({
          title: c.locationSaved,
          description: `${updated.city}${updated.country ? `, ${updated.country}` : ""}`,
        });
      } else {
        toast({ title: c.locationNotFound, variant: "destructive" });
      }
    } catch {
      toast({ title: c.locationNotFound, variant: "destructive" });
    } finally {
      setIsUpdatingLocation(false);
    }
  };

  const handleRetryPushSync = async () => {
    setIsProcessingNotifs(true);
    try {
      const regRes = await enableWebPushIfConfigured(user?.uid, langKey);
      if (regRes.webPushRegistered) {
        setPushBgStatus("ready");
        toast({ title: c.notificationsUpdated, description: c.backgroundPushReady });
      } else if (regRes.reason === "no_vapid") {
        setPushBgStatus("no_vapid");
        toast({ title: c.backgroundPushNoVapid, variant: "destructive" });
      } else {
        setPushBgStatus("error");
        toast({ title: c.backgroundPushError, variant: "destructive" });
      }
    } finally {
      setIsProcessingNotifs(false);
    }
  };

  const handleTestNotification = async () => {
    if (permissionState === "granted") {
      const regRes = await enableWebPushIfConfigured(user?.uid, langKey);
      if (regRes.webPushRegistered) setPushBgStatus("ready");
      else if (regRes.reason === "no_vapid") setPushBgStatus("no_vapid");
      else setPushBgStatus("error");
    }
    const res = await sendTestPrayerNotification(
      langKey,
      settings.soundEnabled,
      settings.muezzin
    );
    if (typeof window !== "undefined") {
      if (isIosNonStandalone()) {
        setPermissionState("ios_pwa");
      } else if ("Notification" in window) {
        setPermissionState(Notification.permission);
      }
    }
    if (res.ok) {
      const chosen = getMuezzinById(settings.muezzin);
      toast({
        title: c.testSent,
        description:
          res.via === "webpush"
            ? `${c.testSentWebPush}${settings.soundEnabled ? ` (${chosen.name})` : ""}`
            : c.testSentLocal,
      });
    } else if (res.reason === "ios_needs_pwa") {
      toast({ title: c.iosPwaHint, variant: "destructive" });
    } else if (res.reason === "denied") {
      toast({ title: c.permDenied, variant: "destructive" });
    } else if (res.reason === "unsupported") {
      toast({ title: c.unsupported, variant: "destructive" });
    } else {
      toast({ title: c.testError, variant: "destructive" });
    }
  };

  const handleBackgroundPushTest = async () => {
    if (isTestingBgPush) return;
    setIsTestingBgPush(true);
    try {
      if (permissionState === "granted") {
        const regRes = await enableWebPushIfConfigured(user?.uid, langKey);
        if (regRes.webPushRegistered) setPushBgStatus("ready");
        else if (regRes.reason === "no_vapid") setPushBgStatus("no_vapid");
      }

      const res = await sendTestPrayerNotification(
        langKey,
        settings.soundEnabled,
        settings.muezzin,
        { delaySeconds: 10, requireWebPush: true }
      );

      if (res.ok) {
        setPushBgStatus("ready");
        toast({
          title: c.bgTestStartedTitle,
          description: c.bgTestStartedDesc,
        });
      } else if (res.reason === "ios_needs_pwa") {
        toast({ title: c.iosPwaHint, variant: "destructive" });
      } else if (res.reason === "denied") {
        toast({ title: c.permDenied, variant: "destructive" });
      } else {
        toast({
          title: c.bgTestFailed,
          description: res.error || undefined,
          variant: "destructive",
        });
      }
    } finally {
      setIsTestingBgPush(false);
    }
  };

  useEffect(() => {
    if (audioUrl && audioRef.current) {
      audioRef.current.src = audioUrl;
      audioRef.current.play().catch(() => {
        setPlayingAudio(null);
      });
    }
  }, [audioUrl]);

  useEffect(() => {
    const audioEl = audioRef.current;
    if (audioEl) {
      const onEnded = () => setPlayingAudio(null);
      audioEl.addEventListener("ended", onEnded);
      return () => audioEl.removeEventListener("ended", onEnded);
    }
  }, []);

  const renderPhraseCards = (
    items: Array<{ id: string; arabic: string; transliteration: string; meaning: string }>
  ) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2.5">
      {items.map((word) => {
        const isPlaying = playingAudio === word.id;
        const isLoading = loadingAudio === word.id;
        return (
          <div
            key={word.id}
            className="flex flex-col justify-between gap-2.5 rounded-xl border border-border bg-card p-3.5"
          >
            <div className="space-y-1">
              <p className="text-2xl font-quranic text-right leading-relaxed text-foreground">
                {word.arabic}
              </p>
              <p className="text-xs italic text-muted-foreground">{word.transliteration}</p>
              <p className="text-sm text-foreground/90">{word.meaning}</p>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/70">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-[40px] px-3"
                onClick={() => handlePlayAudio(word.arabic, word.id)}
                disabled={isLoading || authLoading}
                aria-label={word.transliteration}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>
              <Button variant="ghost" size="sm" className="min-h-[40px] px-3" asChild>
                <Link
                  href={{
                    pathname: "/memorization",
                    query: { text: `${word.arabic}\n\n${word.meaning}` },
                  }}
                >
                  {c.memorize}
                </Link>
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-3 pt-3 pb-8 sm:px-6 sm:pt-5 sm:pb-10">
      <audio ref={audioRef} />

      {/* Compact Mobile-First Header */}
      <header className="mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground text-balance">
          {c.pageTitle}
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">{c.pageSubtitle}</p>
      </header>

      {/* Top 2-Column Summary Strip (Side-by-side even on mobile) */}
      <section className="grid grid-cols-2 gap-2.5 sm:gap-4 mb-4 sm:mb-6">
        <div className="rounded-2xl border border-border bg-card p-3.5 sm:p-4 flex flex-col justify-between min-h-[96px]">
          <span className="text-xs font-medium text-muted-foreground">{c.nextPrayer}</span>
          {nextPrayer ? (
            <div className="mt-1">
              <div className="flex items-baseline justify-between gap-1 flex-wrap">
                <span className="text-lg sm:text-2xl font-bold text-foreground">
                  {nextPrayer.prayer}
                </span>
                <span className="text-base sm:text-xl font-semibold tabular-nums text-primary">
                  {nextPrayer.time}
                </span>
              </div>
              <p className="text-xs text-muted-foreground tabular-nums mt-0.5 truncate">
                {c.inTime} {formatCountdown(nextPrayer.minutesRemaining)} · {location.city}
              </p>
            </div>
          ) : (
            <p className="text-sm font-medium text-muted-foreground tabular-nums mt-2">--:--</p>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-3.5 sm:p-4 flex flex-col justify-between min-h-[96px]">
          <div className="flex items-center justify-between gap-2">
            <Label
              htmlFor="azan-notifs"
              className="text-xs sm:text-sm font-medium text-muted-foreground cursor-pointer"
            >
              {c.enableNotifications}
            </Label>
            <div className="flex items-center gap-1.5 shrink-0">
              {isProcessingNotifs && <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />}
              <Switch
                id="azan-notifs"
                checked={settings.notificationsEnabled}
                onCheckedChange={toggleNotifications}
                disabled={isProcessingNotifs}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 mt-2">
            <span className="text-base sm:text-xl font-bold text-foreground">
              {settings.notificationsEnabled ? c.activeLabel : c.inactiveLabel}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleTestNotification}
              className="min-h-[36px] px-2.5 text-xs whitespace-nowrap shrink-0"
            >
              {c.testButton}
            </Button>
          </div>
        </div>
      </section>

      {permissionState === "denied" && (
        <p className="mb-4 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-destructive">
          {c.permDenied}
        </p>
      )}
      {permissionState === "ios_pwa" && (
        <p className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-amber-700 dark:text-amber-300">
          {c.iosPwaHint}
        </p>
      )}
      {settings.notificationsEnabled && pushBgStatus === "no_vapid" && (
        <p className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-amber-800 dark:text-amber-200">
          {c.backgroundPushNoVapid}
        </p>
      )}
      {settings.notificationsEnabled && pushBgStatus === "error" && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-amber-800 dark:text-amber-200">
          <span>{c.backgroundPushError}</span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleRetryPushSync}
            disabled={isProcessingNotifs}
          >
            {c.retrySync}
          </Button>
        </div>
      )}
      {settings.notificationsEnabled && pushBgStatus === "ready" && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-foreground">
          <span>{c.backgroundPushReady}</span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleBackgroundPushTest}
            disabled={isTestingBgPush}
            className="min-h-[36px] text-xs whitespace-nowrap shrink-0"
          >
            {isTestingBgPush ? (
              <>
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                {c.bgTestRunning}
              </>
            ) : (
              c.bgTestButton
            )}
          </Button>
        </div>
      )}

      {/* Main Split Grid: Side-by-Side on Desktop, Compact Multi-Column Groups on Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Left Column: Prayer Times, Location, Preferences, Muezzin */}
        <div className="lg:col-span-6 space-y-4">
          {/* 5 Prayers Grid (2-col horizontal tiles on mobile, 5-col on sm+) */}
          <section className="rounded-2xl border border-border bg-card p-3.5 sm:p-5 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm sm:text-base font-semibold text-foreground">
                {c.choosePrayers}
              </h2>
              <span className="text-xs text-muted-foreground truncate">
                {!user
                  ? c.guestSyncNote
                  : permissionState === "granted"
                  ? c.permGranted
                  : c.permDefault}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {PRAYER_KEYS.map((prayer, idx) => {
                const isChecked = settings.enabledPrayers[prayer];
                const isLast = idx === PRAYER_KEYS.length - 1;
                return (
                  <label
                    key={prayer}
                    htmlFor={`prayer-${prayer}`}
                    className={`flex items-center justify-between sm:flex-col sm:items-center sm:justify-center gap-1.5 rounded-xl border px-3 py-2.5 min-h-[48px] cursor-pointer transition-colors ${
                      isChecked
                        ? "border-primary/60 bg-primary/5"
                        : "border-border bg-background hover:bg-muted/40"
                    } ${isLast ? "col-span-2 sm:col-span-1" : ""}`}
                  >
                    <div className="flex items-baseline gap-2 sm:flex-col sm:items-center sm:gap-0.5">
                      <span className="text-sm font-semibold text-foreground">{prayer}</span>
                      <span className="text-xs font-mono tabular-nums text-muted-foreground">
                        {timings ? timings[prayer] : "--:--"}
                      </span>
                    </div>
                    <Checkbox
                      id={`prayer-${prayer}`}
                      checked={isChecked}
                      onCheckedChange={(checked) => handlePrayerToggle(prayer, !!checked)}
                    />
                  </label>
                );
              })}
            </div>

            {/* Timing & Sound Side-by-Side even on Mobile */}
            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-border/70">
              <div className="space-y-1">
                <Label htmlFor="lead-time" className="text-xs text-muted-foreground">
                  {c.leadTimeLabel}
                </Label>
                <Select
                  value={String(settings.notifyMinutesBefore)}
                  onValueChange={handleLeadTimeChange}
                >
                  <SelectTrigger id="lead-time" className="min-h-[44px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">{c.leadExact}</SelectItem>
                    <SelectItem value="5">{c.lead5}</SelectItem>
                    <SelectItem value="10">{c.lead10}</SelectItem>
                    <SelectItem value="15">{c.lead15}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <span className="block text-xs text-muted-foreground">{c.soundLabel}</span>
                <label
                  htmlFor="sound-toggle"
                  className="flex items-center justify-between gap-2 rounded-md border border-input bg-background px-3 min-h-[44px] cursor-pointer"
                >
                  <span className="text-sm font-medium text-foreground">
                    {settings.soundEnabled ? c.activeLabel : c.inactiveLabel}
                  </span>
                  <Switch
                    id="sound-toggle"
                    checked={settings.soundEnabled}
                    onCheckedChange={handleSoundToggle}
                  />
                </label>
              </div>
            </div>

            {/* Location Picker in Horizontal Rows */}
            <div className="pt-2 border-t border-border/70 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground truncate">
                  {c.locationLabel}:{" "}
                  <strong className="font-semibold text-foreground">
                    {location.city}
                    {location.country ? `, ${location.country}` : ""}
                  </strong>
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleDetectGps}
                  disabled={isUpdatingLocation}
                  className="min-h-[36px] px-3 whitespace-nowrap shrink-0"
                >
                  {isUpdatingLocation ? (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  ) : null}
                  {c.detectGps}
                </Button>
              </div>
              <form onSubmit={handleCitySearch} className="flex items-center gap-2">
                <Input
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder={c.cityPlaceholder}
                  className="min-h-[44px]"
                />
                <Button
                  type="submit"
                  variant="secondary"
                  disabled={isUpdatingLocation || !cityQuery.trim()}
                  className="min-h-[44px] px-4 whitespace-nowrap shrink-0"
                >
                  {c.searchCity}
                </Button>
              </form>
            </div>
          </section>

          {/* Muezzin Selection (2-col on sm+, compact horizontal rows on mobile) */}
          <section className="rounded-2xl border border-border bg-card p-3.5 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-semibold text-foreground">
                {c.chooseMuezzin}
              </h2>
              {(azanPlayback.isPlaying || azanPlayback.isLoading) && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={stopAzanAudio}
                  className="min-h-[36px] px-3 whitespace-nowrap shrink-0"
                >
                  <Square className="mr-1.5 h-3 w-3 fill-current" />
                  {c.stopAzan}
                </Button>
              )}
            </div>

            <RadioGroup
              value={settings.muezzin}
              onValueChange={handleMuezzinChange}
              className="grid grid-cols-1 sm:grid-cols-2 gap-2"
            >
              {MUEZZIN_OPTIONS.map((m) => {
                const isSelected = settings.muezzin === m.id;
                const isThisPlaying =
                  azanPlayback.muezzinId === m.id && azanPlayback.isPlaying;
                const isThisLoading =
                  azanPlayback.muezzinId === m.id && azanPlayback.isLoading;

                return (
                  <div
                    key={m.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition-colors ${
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border bg-background hover:bg-muted/40"
                    }`}
                  >
                    <RadioGroupItem value={m.id} id={m.id} className="peer sr-only" />
                    <Label
                      htmlFor={m.id}
                      className="flex flex-col flex-1 min-w-0 cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-foreground truncate">
                        {m.name}
                      </span>
                      <span className="text-xs text-muted-foreground truncate mt-0.5">
                        {langKey === "de" ? m.originDe : m.originEn}
                        {isSelected ? ` · ${c.selectedMark}` : ""}
                      </span>
                    </Label>
                    <Button
                      type="button"
                      size="sm"
                      variant={isThisPlaying ? "destructive" : "secondary"}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        void handlePreviewMuezzin(m.id);
                      }}
                      className="min-h-[40px] px-3 shrink-0 whitespace-nowrap"
                      aria-label={`${isThisPlaying ? c.previewStop : c.previewPlay} ${m.name}`}
                    >
                      {isThisLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : isThisPlaying ? (
                        <Square className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Play className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                );
              })}
            </RadioGroup>
          </section>
        </div>

        {/* Right Column: Segmented Tabs for Azan Words, Iqamah, Dua & Guide (avoids vertical stacking) */}
        <section className="lg:col-span-6 rounded-2xl border border-border bg-card p-3.5 sm:p-5 space-y-4">
          <div
            role="tablist"
            aria-label="Azan content"
            className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-muted"
          >
            {(
              [
                { id: "words", label: c.tabWords },
                { id: "iqamah", label: c.tabIqamah },
                { id: "dua", label: c.tabDua },
                { id: "info", label: c.tabInfo },
              ] as const
            ).map((tab) => {
              const active = learnTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setLearnTab(tab.id)}
                  className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap truncate ${
                    active
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {learnTab === "words" && renderPhraseCards(c.words)}

          {learnTab === "iqamah" && (
            <div className="space-y-3">
              <p className="text-xs sm:text-sm text-muted-foreground">{c.iqamahContent}</p>
              {renderPhraseCards(c.iqamahWords)}
            </div>
          )}

          {learnTab === "dua" && (
            <div className="space-y-3">
              <p className="text-xs sm:text-sm text-muted-foreground">{c.duaContent}</p>
              <div className="rounded-xl border border-border bg-background p-4 space-y-3">
                <p className="text-2xl sm:text-3xl font-quranic text-right leading-relaxed text-foreground">
                  {c.dua.arabic}
                </p>
                <p className="text-xs sm:text-sm italic text-muted-foreground">
                  {c.dua.transliteration}
                </p>
                <p className="text-sm text-foreground/90">{c.dua.meaning}</p>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/70">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="min-h-[40px] px-3"
                    onClick={() => handlePlayAudio(c.dua.arabic, c.dua.id)}
                    disabled={loadingAudio === c.dua.id || authLoading}
                    aria-label={c.tabDua}
                  >
                    {loadingAudio === c.dua.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : playingAudio === c.dua.id ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </Button>
                  <Button variant="ghost" size="sm" className="min-h-[40px] px-3" asChild>
                    <Link
                      href={{
                        pathname: "/memorization",
                        query: { text: `${c.dua.arabic}\n\n${c.dua.meaning}` },
                      }}
                    >
                      {c.memorize}
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          )}

          {learnTab === "info" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              <div className="rounded-xl border border-border bg-background p-4 space-y-1.5">
                <h3 className="text-sm font-semibold text-foreground">{c.historyTitle}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{c.historyContent}</p>
              </div>
              <div className="rounded-xl border border-border bg-background p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-foreground">{c.etiquetteTitle}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{c.etiquetteContent}</p>
                <div className="pt-2 border-t border-border/70 space-y-1">
                  <p className="text-xs text-muted-foreground">{c.etiquettePhrase.when}</p>
                  <p className="text-2xl font-quranic text-right text-foreground">
                    {c.etiquettePhrase.arabic}
                  </p>
                  <p className="text-xs italic text-muted-foreground">
                    {c.etiquettePhrase.transliteration}
                  </p>
                  <p className="text-sm text-foreground/90">{c.etiquettePhrase.meaning}</p>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
