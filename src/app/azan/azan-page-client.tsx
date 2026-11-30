"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  
  Play,
  Pause,
  Loader2,
  BrainCircuit,
  Bell,
  BellOff,
  Volume2,
  CheckCircle2,
  LocateFixed,
  Search,
  Send,
  Clock,
  MapPin,
  Square,
} from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { textToSpeech } from "@/ai/flows/text-to-speech";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/lib/firebase";
import { canAccessFeature } from "@/lib/user-usage";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useMemo, useRef, useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DEFAULT_LOCATION_SETTINGS,
  DEFAULT_PRAYER_SETTINGS,
  MUEZZIN_OPTIONS,
  PRAYER_KEYS,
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

const content = {
  de: {
    pageTitle: "Der Gebetsruf (Azan & Benachrichtigungen)",
    pageDescription:
      "Aktiviere präzise Push-Benachrichtigungen für alle 5 täglichen Gebete und lerne die Worte des Azan.",
    backToFeatures: "Zurück zu den Funktionen",
    memorize: "Lernen",
    play: "Abspielen",
    historyTitle: "Geschichte & Bedeutung",
    historyContent:
      "Der Azan wurde im ersten Jahr nach der Hidschra (Auswanderung nach Medina) durch einen wahren Traum des Gefährten Abdullah ibn Zayd (ra) eingeführt. Der erste Muezzin des Islam war Bilal ibn Rabah (ra), der vom Propheten (ﷺ) für seine klangvolle und schöne Stimme ausgewählt wurde. Der Azan ist eine öffentliche Verkündung, die die Muslime fünfmal täglich zum gemeinschaftlichen Gebet ruft.",
    etiquetteTitle: "Was sagt man während des Azan?",
    etiquetteContent:
      "Es ist Sunnah, dem Muezzin aufmerksam zuzuhören und seine Worte zu wiederholen. Eine Ausnahme gibt es:",
    etiquettePhrase: {
      when: "Wenn der Muezzin 'Hayya 'ala s-Salah' oder 'Hayya 'ala l-Falah' sagt, antwortet man:",
      arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ",
      transliteration: "La hawla wa la quwwata illa billah",
      meaning: "Es gibt keine Macht noch Kraft außer bei Allah.",
    },
    wordsTitle: "Die Worte des Azan",
    muezzinSelectionTitle: "Gebetszeit-Push-Benachrichtigungen",
    muezzinSelectionDesc:
      "Erhalte pünktliche Benachrichtigungen für Fajr, Dhuhr, Asr, Maghrib und Isha basierend auf deinem Standort.",
    enableNotifications: "5-Gebete-Benachrichtigungen aktivieren",
    enableSubtext: "Löst Browser- & Push-Meldungen zu deinen täglichen Gebetszeiten aus",
    chooseMuezzin: "Muezzin für den Azan auswählen",
    chooseMuezzinDesc: "Wähle deinen bevorzugten Muezzin und höre dir den echten Gebetsruf direkt an.",
    previewPlay: "Anhören",
    previewStop: "Stopp",
    stopAzan: "Azan stoppen",
    choosePrayers: "Gebete für Benachrichtigungen auswählen",
    choosePrayersDesc: "Aktiviere oder deaktiviere Alarme für jedes der fünf Pflichtgebete.",
    locationLabel: "Standort für Gebetszeiten",
    detectGps: "GPS erkennen",
    cityPlaceholder: "Stadt eingeben (z. B. Berlin, Germany)",
    searchCity: "Übernehmen",
    nextPrayer: "Nächstes Gebet",
    inTime: "in",
    leadTimeLabel: "Erinnerungszeitpunkt",
    leadExact: "Pünktlich zur Gebetszeit",
    lead5: "5 Minuten vorher",
    lead10: "10 Minuten vorher",
    lead15: "15 Minuten vorher",
    soundLabel: "Azan des ausgewählten Muezzins abspielen",
    testButton: "Azan-Push testen",
    testSent: "Azan-Push gesendet!",
    permGranted: "Browser-Berechtigung erteilt",
    permDefault: "Browser fragt beim Aktivieren nach Berechtigung",
    permDenied: "Benachrichtigungen sind im Browser blockiert. Bitte in den Website-Einstellungen erlauben.",
    unsupported: "Dein Browser unterstützt keine Desktop-/Push-Benachrichtigungen.",
    iosPwaHint: "Auf iPhone/iPad: Tippe auf „Teilen“ → „Zum Home-Bildschirm“, um Push-Benachrichtigungen zu aktivieren.",
    testError: "Push-Benachrichtigung konnte nicht zugestellt werden. Bitte prüfe deine Browser- oder System-Benachrichtigungseinstellungen.",
    locationSaved: "Standort für Gebetszeiten aktualisiert",
    locationNotFound: "Stadt konnte nicht gefunden werden. Bitte versuche z. B. 'Köln, Germany'.",
    words: [
      { id: "azan-1", arabic: "ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar (4x)", meaning: "Allah ist der Größte" },
      { id: "azan-2", arabic: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "Ashhadu an la ilaha illallah (2x)", meaning: "Ich bezeuge, dass es keine Gottheit außer Allah gibt" },
      { id: "azan-3", arabic: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ ٱللَّٰهِ", transliteration: "Ashhadu anna Muhammadan Rasulullah (2x)", meaning: "Ich bezeuge, dass Muhammad der Gesandte Allahs ist" },
      { id: "azan-4", arabic: "حَيَّ عَلَى ٱلصَّلَاةِ", transliteration: "Hayya 'ala s-Salah (2x)", meaning: "Eilt zum Gebet" },
      { id: "azan-5", arabic: "حَيَّ عَلَى ٱلْفَلَاحِ", transliteration: "Hayya 'ala l-Falah (2x)", meaning: "Eilt zum Erfolg" },
      { id: "azan-6", arabic: "ٱلصَّلَاةُ خَيْرٌ مِنَ ٱلنَّوْمِ", transliteration: "As-salatu khayrun minan-nawm (2x, nur Fajr)", meaning: "Das Gebet ist besser als der Schlaf" },
      { id: "azan-7", arabic: "ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar (2x)", meaning: "Allah ist der Größte" },
      { id: "azan-8", arabic: "لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "La ilaha illallah (1x)", meaning: "Es gibt keine Gottheit außer Allah" },
    ],
    iqamahTitle: "Die Worte der Iqamah",
    iqamahContent:
      "Die Iqamah ist der zweite Ruf zum Gebet, der unmittelbar vor dem Beginn des Gemeinschaftsgebets (Salah) gesprochen wird.",
    iqamahWords: [
      { id: "iqamah-1", arabic: "ٱللَّٰهُ أَكْبَرُ، ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar, Allahu Akbar", meaning: "Allah ist der Größte, Allah ist der Größte" },
      { id: "iqamah-2", arabic: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "Ashhadu an la ilaha illallah", meaning: "Ich bezeuge, dass es keine Gottheit außer Allah gibt" },
      { id: "iqamah-3", arabic: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ ٱللَّٰهِ", transliteration: "Ashhadu anna Muhammadan Rasulullah", meaning: "Ich bezeuge, dass Muhammad der Gesandte Allahs ist" },
      { id: "iqamah-4", arabic: "حَيَّ عَلَى ٱلصَّلَاةِ", transliteration: "Hayya 'ala s-Salah", meaning: "Eilt zum Gebet" },
      { id: "iqamah-5", arabic: "حَيَّ عَلَى ٱلْفَلَاحِ", transliteration: "Hayya 'ala l-Falah", meaning: "Eilt zum Erfolg" },
      { id: "iqamah-6", arabic: "قَدْ قَامَتِ ٱلصَّلَاةُ، قَدْ قَامَتِ ٱلصَّلَاةُ", transliteration: "Qad qamatis-Salah, Qad qamatis-Salah", meaning: "Das Gebet hat begonnen, das Gebet hat begonnen" },
      { id: "iqamah-7", arabic: "ٱللَّٰهُ أَكْبَرُ، ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar, Allahu Akbar", meaning: "Allah ist der Größte, Allah ist der Größte" },
      { id: "iqamah-8", arabic: "لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "La ilaha illallah", meaning: "Es gibt keine Gottheit außer Allah" },
    ],
    duaTitle: "Bittgebet nach dem Azan",
    duaContent:
      "Nachdem der Gebetsruf beendet ist, ist es Sunnah, Segenswünsche auf den Propheten (ﷺ) zu sprechen und das folgende Dua zu rezitieren:",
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
    notificationsUpdated: "Benachrichtigungseinstellungen gespeichert",
    muezzinUpdated: "Muezzin-Auswahl gespeichert",
    guestSyncNote: "Lokal gespeichert. Melde dich an, um Einstellungen geräteübergreifend zu synchronisieren.",
  },
  en: {
    pageTitle: "The Call to Prayer (Adhan & Alerts)",
    pageDescription:
      "Enable reliable push alerts for the five daily prayers and learn the words and meaning of the Adhan.",
    backToFeatures: "Back to Features",
    memorize: "Memorize",
    play: "Play",
    historyTitle: "History & Significance",
    historyContent:
      "The Adhan was instituted in the first year after the Hijra (migration to Medina) through a true dream of the companion Abdullah ibn Zayd (ra). The first Muezzin of Islam was Bilal ibn Rabah (ra), chosen by the Prophet (ﷺ) for his resonant and beautiful voice.",
    etiquetteTitle: "What to Say During the Adhan",
    etiquetteContent:
      "It is Sunnah to listen attentively to the Muezzin and repeat his words. There is one exception:",
    etiquettePhrase: {
      when: "When the Muezzin says 'Hayya 'ala s-Salah' or 'Hayya 'ala l-Falah', one should respond:",
      arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ",
      transliteration: "La hawla wa la quwwata illa billah",
      meaning: "There is no power and no strength except with Allah.",
    },
    wordsTitle: "The Words of the Adhan",
    muezzinSelectionTitle: "5 Daily Prayer Push Notifications",
    muezzinSelectionDesc:
      "Receive timely alerts for Fajr, Dhuhr, Asr, Maghrib, and Isha based on your selected location.",
    enableNotifications: "Enable 5 Daily Prayer Alerts",
    enableSubtext: "Triggers browser and push notifications at your daily prayer times",
    chooseMuezzin: "Choose Muezzin for Adhan",
    chooseMuezzinDesc: "Pick your preferred Muezzin and preview the authentic call to prayer directly.",
    previewPlay: "Preview",
    previewStop: "Stop",
    stopAzan: "Stop Adhan",
    choosePrayers: "Select Prayers to Notify",
    choosePrayersDesc: "Choose which of the five daily prayers should trigger an alert.",
    locationLabel: "Prayer Times Location",
    detectGps: "Use GPS",
    cityPlaceholder: "Enter city (e.g. London, UK)",
    searchCity: "Apply",
    nextPrayer: "Next Prayer",
    inTime: "in",
    leadTimeLabel: "Alert Timing",
    leadExact: "At exact prayer time",
    lead5: "5 minutes before",
    lead10: "10 minutes before",
    lead15: "15 minutes before",
    soundLabel: "Play selected Muezzin's Adhan",
    testButton: "Test Adhan Push",
    testSent: "Adhan push sent!",
    permGranted: "Browser notification permission granted",
    permDefault: "Browser will ask for permission when enabled",
    permDenied: "Notifications are blocked in your browser. Please allow them in site settings.",
    unsupported: "Your browser does not support notifications.",
    iosPwaHint: "On iPhone/iPad: Tap Share → Add to Home Screen to enable push notifications.",
    testError: "Could not deliver push notification. Please check your browser or OS notification settings.",
    locationSaved: "Prayer location updated",
    locationNotFound: "City could not be found. Try format like 'London, UK'.",
    words: [
      { id: "azan-1", arabic: "ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar (4x)", meaning: "Allah is the Greatest" },
      { id: "azan-2", arabic: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "Ashhadu an la ilaha illallah (2x)", meaning: "I bear witness that there is no deity but Allah" },
      { id: "azan-3", arabic: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ ٱللَّٰهِ", transliteration: "Ashhadu anna Muhammadan Rasulullah (2x)", meaning: "I bear witness that Muhammad is the Messenger of Allah" },
      { id: "azan-4", arabic: "حَيَّ عَلَى ٱلصَّلَاةِ", transliteration: "Hayya 'ala s-Salah (2x)", meaning: "Hasten to the prayer" },
      { id: "azan-5", arabic: "حَيَّ عَلَى ٱلْفَلَاحِ", transliteration: "Hayya 'ala l-Falah (2x)", meaning: "Hasten to success" },
      { id: "azan-6", arabic: "ٱلصَّلَاةُ خَيْرٌ مِنَ ٱلنَّوْمِ", transliteration: "As-salatu khayrun minan-nawm (2x, Fajr only)", meaning: "Prayer is better than sleep" },
      { id: "azan-7", arabic: "ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar (2x)", meaning: "Allah is the Greatest" },
      { id: "azan-8", arabic: "لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "La ilaha illallah (1x)", meaning: "There is no deity but Allah" },
    ],
    iqamahTitle: "The Words of the Iqamah",
    iqamahContent:
      "The Iqamah is the second call to prayer, recited immediately before the congregational prayer (Salah) begins.",
    iqamahWords: [
      { id: "iqamah-1", arabic: "ٱللَّٰهُ أَكْبَرُ، ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar, Allahu Akbar", meaning: "Allah is the Greatest, Allah is the Greatest" },
      { id: "iqamah-2", arabic: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "Ashhadu an la ilaha illallah", meaning: "I bear witness that there is no deity but Allah" },
      { id: "iqamah-3", arabic: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ ٱللَّٰهِ", transliteration: "Ashhadu anna Muhammadan Rasulullah", meaning: "I bear witness that Muhammad is the Messenger of Allah" },
      { id: "iqamah-4", arabic: "حَيَّ عَلَى ٱلصَّلَاةِ", transliteration: "Hayya 'ala s-Salah", meaning: "Hasten to the prayer" },
      { id: "iqamah-5", arabic: "حَيَّ عَلَى ٱلْفَلَاحِ", transliteration: "Hayya 'ala l-Falah", meaning: "Hasten to success" },
      { id: "iqamah-6", arabic: "قَدْ قَامَتِ ٱلصَّلَاةُ، قَدْ قَامَتِ ٱلصَّلَاةُ", transliteration: "Qad qamatis-Salah, Qad qamatis-Salah", meaning: "The prayer has begun, the prayer has begun" },
      { id: "iqamah-7", arabic: "ٱللَّٰهُ أَكْبَرُ، ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar, Allahu Akbar", meaning: "Allah is the Greatest, Allah is the Greatest" },
      { id: "iqamah-8", arabic: "لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "La ilaha illallah", meaning: "There is no deity but Allah" },
    ],
    duaTitle: "Supplication after the Adhan",
    duaContent:
      "After the call to prayer is finished, it is Sunnah to send blessings upon the Prophet (ﷺ) and recite the following Dua:",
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
    notificationsUpdated: "Notification settings saved",
    muezzinUpdated: "Muezzin selection saved",
    guestSyncNote: "Saved locally on this device. Sign in to sync across devices.",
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
  const [permissionState, setPermissionState] = useState<
    NotificationPermission | "unsupported" | "ios_pwa"
  >("default");
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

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
            <Link href="/login">Login</Link>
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

        // Persist both settings AND location so server-side scheduled push always has coordinates
        const [next] = await Promise.all([
          savePrayerSettings(user?.uid, { notificationsEnabled: true }),
          savePrayerLocation(user?.uid, location),
          enableWebPushIfConfigured(user?.uid),
        ]);
        setSettings(next);
        toast({ title: c.notificationsUpdated });
      } else {
        const next = await savePrayerSettings(user?.uid, {
          notificationsEnabled: false,
        });
        setSettings(next);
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
          let timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || location.timezone;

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
        toast({ title: c.locationSaved, description: `${updated.city}${updated.country ? `, ${updated.country}` : ""}` });
      } else {
        toast({ title: c.locationNotFound, variant: "destructive" });
      }
    } catch {
      toast({ title: c.locationNotFound, variant: "destructive" });
    } finally {
      setIsUpdatingLocation(false);
    }
  };

  const handleTestNotification = async () => {
    if (user?.uid && permissionState === "granted") {
      await enableWebPushIfConfigured(user.uid);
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
        description: settings.soundEnabled ? chosen.name : undefined,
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

  useEffect(() => {
    if (audioUrl && audioRef.current) {
      audioRef.current.src = audioUrl;
      audioRef.current.play().catch((e) => console.error("Audio play failed", e));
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

  return (
    <div className="container mx-auto px-4 py-8">
      <audio ref={audioRef} />
      <header className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary">
          {c.pageTitle}
        </h1>
        <p className="text-muted-foreground mt-2 text-base sm:text-lg max-w-3xl mx-auto">
          {c.pageDescription}
        </p>
      </header>

      <div className="max-w-4xl mx-auto space-y-8">
        <Card className="border-border shadow-sm">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Bell className="text-primary h-5 w-5" />
                  {c.muezzinSelectionTitle}
                </CardTitle>
                <CardDescription className="mt-1">{c.muezzinSelectionDesc}</CardDescription>
              </div>
              {nextPrayer && (
                <div className="flex items-center gap-2 text-sm font-medium text-foreground bg-muted/60 border border-border rounded-lg px-3 py-2 shrink-0 tabular-nums">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>
                    {c.nextPrayer}: <strong>{nextPrayer.prayer}</strong> ({nextPrayer.time}) •{" "}
                    {c.inTime} {formatCountdown(nextPrayer.minutesRemaining)}
                  </span>
                </div>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Master Enable Switch */}
            <div className="flex items-center justify-between gap-4 p-4 border border-border rounded-lg bg-muted/30">
              <div className="flex items-center gap-3">
                {settings.notificationsEnabled ? (
                  <Bell className="text-primary h-5 w-5 shrink-0" />
                ) : (
                  <BellOff className="text-muted-foreground h-5 w-5 shrink-0" />
                )}
                <div>
                  <Label htmlFor="azan-notifs" className="font-semibold text-base cursor-pointer">
                    {c.enableNotifications}
                  </Label>
                  <p className="text-xs text-muted-foreground">{c.enableSubtext}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {isProcessingNotifs && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
                <Switch
                  id="azan-notifs"
                  checked={settings.notificationsEnabled}
                  onCheckedChange={toggleNotifications}
                  disabled={isProcessingNotifs}
                />
              </div>
            </div>

            {permissionState === "denied" && (
              <p className="text-sm text-destructive font-medium">{c.permDenied}</p>
            )}
            {permissionState === "ios_pwa" && (
              <p className="text-sm text-amber-600 dark:text-amber-400 font-medium">{c.iosPwaHint}</p>
            )}

            {/* Location Picker */}
            <div className="space-y-3 p-4 border border-border rounded-lg bg-card">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <Label className="text-sm font-semibold flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  {c.locationLabel}:{" "}
                  <span className="font-normal text-muted-foreground">
                    {location.city}
                    {location.country ? `, ${location.country}` : ""}
                  </span>
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleDetectGps}
                  disabled={isUpdatingLocation}
                  className="whitespace-nowrap shrink-0"
                >
                  {isUpdatingLocation ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <LocateFixed className="mr-2 h-4 w-4" />
                  )}
                  {c.detectGps}
                </Button>
              </div>
              <form onSubmit={handleCitySearch} className="flex gap-2">
                <Input
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder={c.cityPlaceholder}
                />
                <Button
                  type="submit"
                  variant="secondary"
                  disabled={isUpdatingLocation || !cityQuery.trim()}
                  className="whitespace-nowrap shrink-0"
                >
                  <Search className="mr-2 h-4 w-4" />
                  {c.searchCity}
                </Button>
              </form>
            </div>

            {/* 5 Daily Prayers Checkboxes with Live Times */}
            <div className="space-y-3">
              <div>
                <Label className="text-base font-semibold">{c.choosePrayers}</Label>
                <p className="text-sm text-muted-foreground">{c.choosePrayersDesc}</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {PRAYER_KEYS.map((prayer) => {
                  const isChecked = settings.enabledPrayers[prayer];
                  return (
                    <label
                      key={prayer}
                      htmlFor={`prayer-${prayer}`}
                      className="flex flex-col items-center justify-between gap-2 p-3 border border-border rounded-lg bg-card hover:bg-muted/40 transition-colors cursor-pointer min-h-[92px]"
                    >
                      <span className="text-sm font-semibold">{prayer}</span>
                      <span className="text-xs font-mono tabular-nums text-muted-foreground">
                        {timings ? timings[prayer] : "--:--"}
                      </span>
                      <Checkbox
                        id={`prayer-${prayer}`}
                        checked={isChecked}
                        onCheckedChange={(checked) => handlePrayerToggle(prayer, !!checked)}
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Timing Offset, Sound & Test Button */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border">
              <div className="space-y-2">
                <Label htmlFor="lead-time">{c.leadTimeLabel}</Label>
                <Select
                  value={String(settings.notifyMinutesBefore)}
                  onValueChange={handleLeadTimeChange}
                >
                  <SelectTrigger id="lead-time">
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

              <div className="flex items-center justify-between p-3 border border-border rounded-lg bg-card">
                <Label htmlFor="sound-toggle" className="text-sm font-medium flex items-center gap-2 cursor-pointer">
                  <Volume2 className="h-4 w-4 text-primary" />
                  {c.soundLabel}
                </Label>
                <Switch
                  id="sound-toggle"
                  checked={settings.soundEnabled}
                  onCheckedChange={handleSoundToggle}
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <p className="text-xs text-muted-foreground">
                {!user
                  ? c.guestSyncNote
                  : permissionState === "granted"
                  ? c.permGranted
                  : c.permDefault}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                {(azanPlayback.isPlaying || azanPlayback.isLoading) && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={stopAzanAudio}
                    className="whitespace-nowrap shrink-0"
                  >
                    <Square className="mr-1.5 h-3.5 w-3.5 fill-current" />
                    {c.stopAzan}
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleTestNotification}
                  className="whitespace-nowrap shrink-0"
                >
                  <Send className="mr-2 h-4 w-4" />
                  {c.testButton}
                </Button>
              </div>
            </div>

            {/* Muezzin Voice Style with Live Audio Preview */}
            <div className="space-y-4 pt-4 border-t border-border">
              <div>
                <Label className="text-base font-semibold">{c.chooseMuezzin}</Label>
                <p className="text-sm text-muted-foreground mt-0.5">{c.chooseMuezzinDesc}</p>
              </div>
              <RadioGroup
                value={settings.muezzin}
                onValueChange={handleMuezzinChange}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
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
                      className={`relative flex items-center justify-between gap-3 p-4 border rounded-lg transition-colors ${
                        isSelected
                          ? "border-primary bg-primary/5"
                          : "border-border bg-card hover:bg-muted/50"
                      }`}
                    >
                      <RadioGroupItem value={m.id} id={m.id} className="peer sr-only" />
                      <Label
                        htmlFor={m.id}
                        className="flex flex-col flex-1 min-w-0 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-semibold truncate">{m.name}</span>
                          {isSelected && (
                            <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground mt-0.5">
                          {langKey === "de" ? m.descriptionDe : m.descriptionEn} •{" "}
                          {langKey === "de" ? m.originDe : m.originEn}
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
                        className="shrink-0 whitespace-nowrap"
                        aria-label={`${isThisPlaying ? c.previewStop : c.previewPlay} ${m.name}`}
                      >
                        {isThisLoading ? (
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                        ) : isThisPlaying ? (
                          <Square className="mr-1.5 h-3.5 w-3.5 fill-current" />
                        ) : (
                          <Play className="mr-1.5 h-3.5 w-3.5" />
                        )}
                        {isThisPlaying ? c.previewStop : c.previewPlay}
                      </Button>
                    </div>
                  );
                })}
              </RadioGroup>
            </div>
          </CardContent>
        </Card>

        <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
          <AccordionItem value="item-0">
            <AccordionTrigger className="text-2xl hover:no-underline text-left">
              {c.historyTitle}
            </AccordionTrigger>
            <AccordionContent className="text-lg text-muted-foreground">
              {c.historyContent}
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-1">
            <AccordionTrigger className="text-2xl text-left hover:no-underline">
              {c.etiquetteTitle}
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <p className="text-lg text-muted-foreground">{c.etiquetteContent}</p>
              <Card className="bg-primary/5">
                <CardContent className="p-4 space-y-2">
                  <p className="text-sm text-muted-foreground">{c.etiquettePhrase.when}</p>
                  <p className="text-2xl font-quranic text-right">{c.etiquettePhrase.arabic}</p>
                  <p className="text-muted-foreground italic text-right">
                    {c.etiquettePhrase.transliteration}
                  </p>
                  <p className="text-foreground/80 text-right mt-1">
                    &quot;{c.etiquettePhrase.meaning}&quot;
                  </p>
                </CardContent>
              </Card>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger className="text-2xl hover:no-underline text-left">
              {c.wordsTitle}
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                {c.words.map((word) => {
                  const isPlaying = playingAudio === word.id;
                  const isLoading = loadingAudio === word.id;
                  return (
                    <Card key={word.id} className="p-4 border-b">
                      <p className="text-3xl font-quranic text-right">{word.arabic}</p>
                      <p className="text-muted-foreground italic text-right mt-1">
                        {word.transliteration}
                      </p>
                      <p className="text-foreground/80 text-right mt-2">&quot;{word.meaning}&quot;</p>
                      <div className="flex justify-end items-center mt-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handlePlayAudio(word.arabic, word.id)}
                          disabled={isLoading || authLoading}
                        >
                          {isLoading ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                          ) : isPlaying ? (
                            <Pause className="h-5 w-5" />
                          ) : (
                            <Play className="h-5 w-5" />
                          )}
                        </Button>
                        <Button variant="ghost" size="sm" asChild>
                          <Link
                            href={{
                              pathname: "/memorization",
                              query: { text: `${word.arabic}\n\n${word.meaning}` },
                            }}
                          >
                            <BrainCircuit className="mr-2 h-4 w-4" />
                            {c.memorize}
                          </Link>
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-3">
            <AccordionTrigger className="text-2xl hover:no-underline text-left">
              {c.iqamahTitle}
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <p className="text-lg text-muted-foreground">{c.iqamahContent}</p>
              <div className="space-y-4">
                {c.iqamahWords.map((word) => {
                  const isPlaying = playingAudio === word.id;
                  const isLoading = loadingAudio === word.id;
                  return (
                    <Card key={word.id} className="p-4 border-b">
                      <p className="text-3xl font-quranic text-right">{word.arabic}</p>
                      <p className="text-muted-foreground italic text-right mt-1">
                        {word.transliteration}
                      </p>
                      <p className="text-foreground/80 text-right mt-2">&quot;{word.meaning}&quot;</p>
                      <div className="flex justify-end items-center mt-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handlePlayAudio(word.arabic, word.id)}
                          disabled={isLoading || authLoading}
                        >
                          {isLoading ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                          ) : isPlaying ? (
                            <Pause className="h-5 w-5" />
                          ) : (
                            <Play className="h-5 w-5" />
                          )}
                        </Button>
                        <Button variant="ghost" size="sm" asChild>
                          <Link
                            href={{
                              pathname: "/memorization",
                              query: { text: `${word.arabic}\n\n${word.meaning}` },
                            }}
                          >
                            <BrainCircuit className="mr-2 h-4 w-4" />
                            {c.memorize}
                          </Link>
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-4">
            <AccordionTrigger className="text-2xl hover:no-underline text-left">
              {c.duaTitle}
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <p className="text-lg text-muted-foreground">{c.duaContent}</p>
              <Card className="bg-primary/5">
                <CardContent className="p-6 space-y-3">
                  <p className="text-3xl font-quranic text-right">{c.dua.arabic}</p>
                  <p className="text-muted-foreground italic text-right">
                    {c.dua.transliteration}
                  </p>
                  <p className="text-foreground/80 text-right mt-2">&quot;{c.dua.meaning}&quot;</p>
                  <div className="flex justify-end items-center mt-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handlePlayAudio(c.dua.arabic, c.dua.id)}
                      disabled={loadingAudio === c.dua.id || authLoading}
                    >
                      {loadingAudio === c.dua.id ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : playingAudio === c.dua.id ? (
                        <Pause className="h-5 w-5" />
                      ) : (
                        <Play className="h-5 w-5" />
                      )}
                    </Button>
                    <Button variant="ghost" size="sm" asChild>
                      <Link
                        href={{
                          pathname: "/memorization",
                          query: { text: `${c.dua.arabic}\n\n${c.dua.meaning}` },
                        }}
                      >
                        <BrainCircuit className="mr-2 h-4 w-4" />
                        {c.memorize}
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}
