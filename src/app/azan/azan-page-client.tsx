
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Play, Pause, Loader2, BrainCircuit, Bell, BellOff, Volume2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db, functions } from '@/lib/firebase';
import { canAccessFeature } from '@/lib/user-usage';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useRef, useState } from 'react';
import { doc, onSnapshot, setDoc, getDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';

const muezzins = [
    { id: 'alafasy', name: 'Mishary Rashid Alafasy', description: 'Klar und melodisch' },
    { id: 'abdulbasit', name: 'Abdul Basit Abdus Samad', description: 'Klassisch und kraftvoll' },
    { id: 'makkah', name: 'Makkah Official', description: 'Live-Gefühl aus dem Haram' },
    { id: 'hussary', name: 'Al-Hussary', description: 'Präzise Tajweed-Aussprache' }
];

const prayerList = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

const content = {
    de: {
        pageTitle: "Der Gebetsruf (Azan & Iqamah)",
        pageDescription: "Lerne die Worte, die Bedeutung und die Geschichte des islamischen Rufs zum Gebet.",
        backToFeatures: "Zurück zu den Funktionen",
        memorize: "Lernen",
        play: "Abspielen",
        historyTitle: "Geschichte & Bedeutung",
        historyContent: "Der Azan wurde im ersten Jahr nach der Hidschra (Auswanderung nach Medina) durch einen wahren Traum des Gefährten Abdullah ibn Zayd (ra) eingeführt. Der erste Muezzin des Islam war Bilal ibn Rabah (ra), der vom Propheten (ﷺ) für seine klangvolle und schöne Stimme ausgewählt wurde. Der Azan ist eine öffentliche Verkündung, die die Muslime fünfmal täglich zum gemeinschaftlichen Gebet ruft. Er symbolisiert die Einheit der Gemeinschaft und ist eine ständige Erinnerung an Allah.",
        etiquetteTitle: "Was sagt man während des Azan?",
        etiquetteContent: "Es ist Sunnah, dem Muezzin aufmerksam zuzuhören und seine Worte zu wiederholen. Eine Ausnahme gibt es:",
        etiquettePhrase: {
          when: "Wenn der Muezzin 'Hayya 'ala s-Salah' oder 'Hayya 'ala l-Falah' sagt, antwortet man:",
          arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ",
          transliteration: "La hawla wa la quwwata illa billah",
          meaning: "Es gibt keine Macht noch Kraft außer bei Allah."
        },
        wordsTitle: "Die Worte des Azan",
        muezzinSelectionTitle: "Muezzin & Benachrichtigungen",
        muezzinSelectionDesc: "Wähle deinen bevorzugten Muezzin und aktiviere Push-Benachrichtigungen für die Gebetszeiten.",
        enableNotifications: "Benachrichtigungen aktivieren",
        chooseMuezzin: "Muezzin auswählen",
        choosePrayers: "Gebete auswählen",
        choosePrayersDesc: "Wähle aus, für welche Gebete du eine Benachrichtigung erhalten möchtest.",
        words: [
            { id: 'azan-1', arabic: "ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar (4x)", meaning: "Allah ist der Größte" },
            { id: 'azan-2', arabic: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "Ashhadu an la ilaha illallah (2x)", meaning: "Ich bezeuge, dass es keine Gottheit außer Allah gibt" },
            { id: 'azan-3', arabic: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ ٱللَّٰهِ", transliteration: "Ashhadu anna Muhammadan Rasulullah (2x)", meaning: "Ich bezeuge, dass Muhammad der Gesandte Allahs ist" },
            { id: 'azan-4', arabic: "حَيَّ عَلَى ٱلصَّلَاةِ", transliteration: "Hayya 'ala s-Salah (2x)", meaning: "Eilt zum Gebet" },
            { id: 'azan-5', arabic: "حَيَّ عَلَى ٱلْفَلَاحِ", transliteration: "Hayya 'ala l-Falah (2x)", meaning: "Eilt zum Erfolg" },
            { id: 'azan-6', arabic: "ٱلصَّلَاةُ خَيْرٌ مِنَ ٱلنَّوْمِ", transliteration: "As-salatu khayrun minan-nawm (2x, nur Fajr)", meaning: "Das Gebet ist besser als der Schlaf" },
            { id: 'azan-7', arabic: "ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar (2x)", meaning: "Allah ist der Größte" },
            { id: 'azan-8', arabic: "لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "La ilaha illallah (1x)", meaning: "Es gibt keine Gottheit außer Allah" }
        ],
        iqamahTitle: "Die Worte der Iqamah",
        iqamahContent: "Die Iqamah ist der zweite Ruf zum Gebet, der unmittelbar vor dem Beginn des Gemeinschaftsgebets (Salah) gesprochen wird. Sie signalisiert, dass das Gebet nun beginnt.",
        iqamahWords: [
            { id: 'iqamah-1', arabic: "ٱللَّٰهُ أَكْبَرُ، ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar, Allahu Akbar", meaning: "Allah ist der Größte, Allah ist der Größte" },
            { id: 'iqamah-2', arabic: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "Ashhadu an la ilaha illallah", meaning: "Ich bezeuge, dass es keine Gottheit außer Allah gibt" },
            { id: 'iqamah-3', arabic: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ ٱللَّٰهِ", transliteration: "Ashhadu anna Muhammadan Rasulullah", meaning: "Ich bezeuge, dass Muhammad der Gesandte Allahs ist" },
            { id: 'iqamah-4', arabic: "حَيَّ عَلَى ٱلصَّلَاةِ", transliteration: "Hayya 'ala s-Salah", meaning: "Eilt zum Gebet" },
            { id: 'iqamah-5', arabic: "حَيَّ عَلَى ٱلْفَلَاحِ", transliteration: "Hayya 'ala l-Falah", meaning: "Eilt zum Erfolg" },
            { id: 'iqamah-6', arabic: "قَدْ قَامَتِ ٱلصَّلَاةُ، قَدْ قَامَتِ ٱلصَّلَاةُ", transliteration: "Qad qamatis-Salah, Qad qamatis-Salah", meaning: "Das Gebet hat begonnen, das Gebet hat begonnen" },
            { id: 'iqamah-7', arabic: "ٱللَّٰهُ أَكْبَرُ، ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar, Allahu Akbar", meaning: "Allah ist der Größte, Allah ist der Größte" },
            { id: 'iqamah-8', arabic: "لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "La ilaha illallah", meaning: "Es gibt keine Gottheit außer Allah" }
        ],
        duaTitle: "Bittgebet nach dem Azan",
        duaContent: "Nachdem der Gebetsruf beendet ist, ist es Sunnah, Segenswünsche auf den Propheten (ﷺ) zu sprechen und das folgende Dua zu rezitieren:",
        dua: {
            id: 'dua-azan',
            arabic: "اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ",
            transliteration: "Allahumma Rabba hadhihi-d-da'wat-it-tammah, was-salat-il-qa'imah, ati Muhammadan-il-wasilata wal-fadilah, wab'ath-hu maqaman mahmudan-il-ladhi wa'adtah.",
            meaning: "O Allah, Herr dieses vollkommenen Rufes und des bevorstehenden Gebets, gewähre Muhammad die Wasilah (eine hohe Stufe im Paradies) und die Fadhilah (eine besondere Ehre) und erhebe ihn zu dem gepriesenen Rang, den Du ihm versprochen hast."
        },
        proFeature: "Pro-Funktion",
        upgradeButton: "Jetzt upgraden",
        loginRequired: "Anmeldung erforderlich",
        notificationsUpdated: "Einstellungen aktualisiert",
        muezzinUpdated: "Muezzin-Auswahl gespeichert",
        configMissing: "Systemfehler: VAPID-Schlüssel fehlt. Bitte kontaktiere den Support.",
        noSW: "Dein Browser unterstützt keine Push-Benachrichtigungen oder der Dienst ist nicht bereit.",
        permDenied: "Benachrichtigungen wurden blockiert. Bitte erlaube sie in deinen Browsereinstellungen."
    },
    en: {
        pageTitle: "The Call to Prayer (Adhan & Iqamah)",
        pageDescription: "Learn the words, meaning, and history of the Islamic call to prayer.",
        backToFeatures: "Back to Features",
        memorize: "Memorize",
        play: "Play",
        historyTitle: "History & Significance",
        historyContent: "The Adhan was instituted in the first year after the Hijra (migration to Medina) through a true dream of the companion Abdullah ibn Zayd (ra). The first Muezzin of Islam was Bilal ibn Rabah (ra), chosen by the Prophet (ﷺ) for his resonant and beautiful voice. The Adhan is a public proclamation that calls Muslims to congregational prayer five times a day. It symbolizes the unity of the community and is a constant reminder of Allah.",
        etiquetteTitle: "What to Say During the Adhan",
        etiquetteContent: "It is Sunnah to listen attentively to the Muezzin and repeat his words. There is one exception:",
        etiquettePhrase: {
          when: "When the Muezzin says 'Hayya 'ala s-Salah' or 'Hayya 'ala l-Falah', one should respond:",
          arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ",
          transliteration: "La hawla wa la quwwata illa billah",
          meaning: "There is no power and no strength except with Allah."
        },
        wordsTitle: "The Words of the Adhan",
        muezzinSelectionTitle: "Muezzin & Notifications",
        muezzinSelectionDesc: "Choose your favorite Muezzin and enable push notifications for prayer times.",
        enableNotifications: "Enable Notifications",
        chooseMuezzin: "Choose Muezzin",
        choosePrayers: "Select Prayers",
        choosePrayersDesc: "Select which prayers you want to be notified for.",
        words: [
            { id: 'azan-1', arabic: "ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar (4x)", meaning: "Allah is the Greatest" },
            { id: 'azan-2', arabic: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "Ashhadu an la ilaha illallah (2x)", meaning: "I bear witness that there is no deity but Allah" },
            { id: 'azan-3', arabic: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ ٱللَّٰهِ", transliteration: "Ashhadu anna Muhammadan Rasulullah (2x)", meaning: "I bear witness that Muhammad is the Messenger of Allah" },
            { id: 'azan-4', arabic: "حَيَّ عَلَى ٱلصَّلَاةِ", transliteration: "Hayya 'ala s-Salah (2x)", meaning: "Hasten to the prayer" },
            { id: 'azan-5', arabic: "حَيَّ عَلَى ٱلْفَلَاحِ", transliteration: "Hayya 'ala l-Falah (2x)", meaning: "Hasten to success" },
            { id: 'azan-6', arabic: "ٱلصَّلَاةُ خَيْرٌ مِنَ ٱلنَّوْمِ", transliteration: "As-salatu khayrun minan-nawm (2x, Fajr only)", meaning: "Prayer is better than sleep" },
            { id: 'azan-7', arabic: "ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar (2x)", meaning: "Allah is the Greatest" },
            { id: 'azan-8', arabic: "لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "La ilaha illallah (1x)", meaning: "There is no deity but Allah" }
        ],
        iqamahTitle: "The Words of the Iqamah",
        iqamahContent: "The Iqamah is the second call to prayer, recited immediately before the congregational prayer (Salah) begins. It signals that the prayer is about to start.",
        iqamahWords: [
            { id: 'iqamah-1', arabic: "ٱللَّٰهُ أَكْبَرُ، ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar, Allahu Akbar", meaning: "Allah is the Greatest, Allah is the Greatest" },
            { id: 'iqamah-2', arabic: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "Ashhadu an la ilaha illallah", meaning: "I bear witness that there is no deity but Allah" },
            { id: 'iqamah-3', arabic: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ ٱللَّٰهِ", transliteration: "Ashhadu anna Muhammadan Rasulullah", meaning: "I bear witness that Muhammad is the Messenger of Allah" },
            { id: 'iqamah-4', arabic: "حَيَّ عَلَى ٱلصَّلَاةِ", transliteration: "Hayya 'ala s-Salah", meaning: "Eilt zum Gebet" },
            { id: 'iqamah-5', arabic: "حَيَّ عَلَى ٱلْفَلَاحِ", transliteration: "Hayya 'ala l-Falah", meaning: "Eilt zum Erfolg" },
            { id: 'iqamah-6', arabic: "قَدْ قَامَتِ ٱلصَّلَاةُ، قَدْ قَامَتِ ٱلصَّلَاةُ", transliteration: "Qad qamatis-Salah, Qad qamatis-Salah", meaning: "The prayer has begun, the prayer has begun" },
            { id: 'iqamah-7', arabic: "ٱللَّٰهُ أَكْبَرُ، ٱللَّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar, Allahu Akbar", meaning: "Allah is the Greatest, Allah is the Greatest" },
            { id: 'iqamah-8', arabic: "لَا إِلَهَ إِلَّا ٱللَّٰهُ", transliteration: "La ilaha illallah", meaning: "There is no deity but Allah" }
        ],
        duaTitle: "Supplication after the Adhan",
        duaContent: "After the call to prayer is finished, it is Sunnah to send blessings upon the Prophet (ﷺ) and recite the following Dua:",
        dua: {
            id: 'dua-azan',
            arabic: "اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ",
            transliteration: "Allahumma Rabba hadhihi-d-da'wat-it-tammah, was-salat-il-qa'imah, ati Muhammadan-il-wasilata wal-fadilah, wab'ath-hu maqaman mahmudan-il-ladhi wa'adtah.",
            meaning: "O Allah, Lord of this perfect call and the prayer to be offered, grant Muhammad the Wasilah (a high station in Paradise) and Fadhilah (a special honor) and raise him to the praiseworthy station that You have promised him."
        },
        proFeature: "Pro Feature",
        upgradeButton: "Upgrade Now",
        loginRequired: "Login Required",
        notificationsUpdated: "Settings updated",
        muezzinUpdated: "Muezzin selection saved",
        configMissing: "System error: VAPID key missing. Please contact support.",
        noSW: "Your browser does not support push notifications or service is not ready.",
        permDenied: "Notifications blocked. Please allow them in your browser settings."
    }
}

const urlBase64ToUint8Array = (base64String: string) => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
};

export default function AzanPageClient() {
  const { language } = useLanguage();
  const c = content[language] || content.de;
  const { toast } = useToast();

  const [user, authLoading] = useAuthState(auth);
  const [hasAccess, setHasAccess] = useState(false);
  
  const [selectedMuezzin, setSelectedMuezzin] = useState('alafasy');
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [isProcessingNotifs, setIsProcessingNotifs] = useState(false);
  const [enabledPrayers, setEnabledPrayers] = useState<Record<string, boolean>>({
      Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true
  });
  const [vapidKey, setVapidKey] = useState<string | null>(null);

  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [loadingAudio, setLoadingAudio] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!authLoading) {
      canAccessFeature(user?.uid || null, 'text_to_speech').then(setHasAccess);
    }
    
    if (user) {
        // Load Azan settings
        const azanRef = doc(db, 'users', user.uid, 'settings', 'azan');
        const unsub = onSnapshot(azanRef, (snap) => {
            if (snap.exists()) {
                const data = snap.data();
                setSelectedMuezzin(data?.muezzin || 'alafasy');
                setNotificationsEnabled(data?.notificationsEnabled || false);
                if (data?.enabledPrayers) {
                    setEnabledPrayers(data.enabledPrayers);
                }
            }
        });
        
        // Get VAPID key for push
        const fetchVapidKey = async () => {
            try {
                const configRef = doc(db, 'config', 'apiKeys');
                const snap = await getDoc(configRef);
                if (snap.exists()) {
                    setVapidKey(snap.data().vapidPublicKey || null);
                }
            } catch (e) {
                console.error("VAPID fetch failed", e);
            }
        };
        fetchVapidKey();

        return () => unsub();
    }
  }, [user, authLoading]);

  const handlePlayAudio = async (textToPlay: string, id: string) => {
    if (!user) {
        toast({ title: c.loginRequired, variant: 'destructive', description: <Button asChild><Link href="/login">Login</Link></Button>});
        return;
    }
    if (!hasAccess) {
        toast({ title: c.proFeature, variant: 'destructive', description: <Button asChild><Link href="/subscribe">{c.upgradeButton}</Link></Button>});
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
      if (!user) return;
      setSelectedMuezzin(val);
      await setDoc(doc(db, 'users', user.uid, 'settings', 'azan'), { muezzin: val }, { merge: true });
      toast({ title: c.muezzinUpdated });
  };

  const handlePrayerToggle = async (prayer: string, checked: boolean) => {
      if (!user) return;
      const newEnabled = { ...enabledPrayers, [prayer]: checked };
      setEnabledPrayers(newEnabled);
      await setDoc(doc(db, 'users', user.uid, 'settings', 'azan'), { enabledPrayers: newEnabled }, { merge: true });
      toast({ title: c.notificationsUpdated });
  };

  const toggleNotifications = async (checked: boolean) => {
      if (!user) {
          toast({ title: c.loginRequired, variant: "destructive" });
          return;
      }

      if (!vapidKey) {
          console.error("VAPID Key not found in config/apiKeys");
          toast({ title: c.configMissing, variant: "destructive" });
          return;
      }

      setIsProcessingNotifs(true);
      
      if (checked) {
          try {
              // Browser-Check
              if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
                  toast({ title: c.noSW, variant: "destructive" });
                  setIsProcessingNotifs(false);
                  return;
              }

              const permission = await Notification.requestPermission();
              if (permission !== 'granted') {
                  toast({ title: c.permDenied, variant: "destructive" });
                  setIsProcessingNotifs(false);
                  return;
              }

              const swRegistration = await navigator.serviceWorker.ready;
              if (!swRegistration) {
                  toast({ title: c.noSW, variant: "destructive" });
                  setIsProcessingNotifs(false);
                  return;
              }

              const subscription = await swRegistration.pushManager.subscribe({
                  userVisibleOnly: true,
                  applicationServerKey: urlBase64ToUint8Array(vapidKey),
              });

              const saveSub = httpsCallable(functions, 'saveSubscription');
              await saveSub({ subscription: subscription.toJSON(), topic: 'azan' });
              
              setNotificationsEnabled(true);
              await setDoc(doc(db, 'users', user.uid, 'settings', 'azan'), { notificationsEnabled: true }, { merge: true });
              toast({ title: c.notificationsUpdated });
          } catch (error) {
              console.error("Notification enable error:", error);
              toast({ title: "Error", description: error instanceof Error ? error.message : "Unknown error", variant: "destructive" });
          } finally {
              setIsProcessingNotifs(false);
          }
      } else {
          try {
              setNotificationsEnabled(false);
              await setDoc(doc(db, 'users', user.uid, 'settings', 'azan'), { notificationsEnabled: false }, { merge: true });
              toast({ title: c.notificationsUpdated });
          } catch (error) {
              console.error("Notification disable error:", error);
          } finally {
              setIsProcessingNotifs(false);
          }
      }
  };

  useEffect(() => {
    if (audioUrl && audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.play().catch(e => console.error("Audio play failed", e));
    }
  }, [audioUrl]);
  
   useEffect(() => {
    const audioEl = audioRef.current;
    if(audioEl) {
        const onEnded = () => setPlayingAudio(null);
        audioEl.addEventListener('ended', onEnded);
        return () => audioEl.removeEventListener('ended', onEnded);
    }
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
        <audio ref={audioRef} />
        <Button asChild variant="ghost" className="mb-8">
            <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {c.backToFeatures}
            </Link>
        </Button>
        <header className="text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tight text-primary">
                {c.pageTitle}
            </h1>
            <p className="text-muted-foreground mt-2 text-lg max-w-3xl mx-auto">{c.pageDescription}</p>
        </header>

        <div className="max-w-4xl mx-auto space-y-8">
             <Card className="border-primary/20 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Volume2 className="text-primary h-6 w-6" />
                        {c.muezzinSelectionTitle}
                    </CardTitle>
                    <CardDescription>{c.muezzinSelectionDesc}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                    <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                        <div className="flex items-center gap-3">
                            {notificationsEnabled ? <Bell className="text-primary h-5 w-5" /> : <BellOff className="text-muted-foreground h-5 w-5" />}
                            <div>
                                <Label htmlFor="azan-notifs" className="font-bold">{c.enableNotifications}</Label>
                                <p className="text-xs text-muted-foreground">Push-Meldungen zu Gebetszeiten</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            {isProcessingNotifs && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
                            <Switch 
                                id="azan-notifs" 
                                checked={notificationsEnabled} 
                                onCheckedChange={toggleNotifications} 
                                disabled={!user || isProcessingNotifs} 
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <Label className="text-lg font-semibold">{c.choosePrayers}</Label>
                        <p className="text-sm text-muted-foreground -mt-2">{c.choosePrayersDesc}</p>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                            {prayerList.map(prayer => (
                                <div key={prayer} className="flex flex-col items-center gap-2 p-3 border rounded-lg bg-card">
                                    <Label htmlFor={`prayer-${prayer}`} className="text-sm font-bold">{prayer}</Label>
                                    <Checkbox 
                                        id={`prayer-${prayer}`} 
                                        checked={enabledPrayers[prayer]} 
                                        onCheckedChange={(checked) => handlePrayerToggle(prayer, !!checked)}
                                        disabled={!user || !notificationsEnabled}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t">
                        <Label className="text-lg font-semibold">{c.chooseMuezzin}</Label>
                        <RadioGroup value={selectedMuezzin} onValueChange={handleMuezzinChange} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {muezzins.map((m) => (
                                <div key={m.id} className="relative">
                                    <RadioGroupItem value={m.id} id={m.id} className="peer sr-only" />
                                    <Label
                                        htmlFor={m.id}
                                        className="flex flex-col p-4 border-2 rounded-lg cursor-pointer peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 hover:bg-muted/50 transition-all"
                                    >
                                        <div className="flex justify-between items-center">
                                            <span className="font-bold">{m.name}</span>
                                            {selectedMuezzin === m.id && <CheckCircle2 className="h-4 w-4 text-primary" />}
                                        </div>
                                        <span className="text-xs text-muted-foreground">{m.description}</span>
                                    </Label>
                                </div>
                            ))}
                        </RadioGroup>
                    </div>
                </CardContent>
             </Card>

             <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
                <AccordionItem value="item-0">
                    <AccordionTrigger className="text-2xl hover:no-underline text-left">{c.historyTitle}</AccordionTrigger>
                    <AccordionContent className="text-lg text-muted-foreground">
                        {c.historyContent}
                    </AccordionContent>
                </AccordionItem>
                 <AccordionItem value="item-1">
                    <AccordionTrigger className="text-2xl text-left hover:no-underline">{c.etiquetteTitle}</AccordionTrigger>
                    <AccordionContent className="space-y-4">
                         <p className="text-lg text-muted-foreground">{c.etiquetteContent}</p>
                         <Card className="bg-primary/5">
                            <CardContent className="p-4 space-y-2">
                                <p className="text-sm text-muted-foreground">{c.etiquettePhrase.when}</p>
                                <p className="text-2xl font-quranic text-right">{c.etiquettePhrase.arabic}</p>
                                <p className="text-muted-foreground italic text-right">{c.etiquettePhrase.transliteration}</p>
                                <p className="text-foreground/80 text-right mt-1">&quot;{c.etiquettePhrase.meaning}&quot;</p>
                            </CardContent>
                        </Card>
                    </AccordionContent>
                </AccordionItem>
                 <AccordionItem value="item-2">
                    <AccordionTrigger className="text-2xl hover:no-underline text-left">{c.wordsTitle}</AccordionTrigger>
                    <AccordionContent>
                        <div className="space-y-4">
                            {c.words.map((word) => {
                                const isPlaying = playingAudio === word.id;
                                const isLoading = loadingAudio === word.id;
                                return (
                                <Card key={word.id} className="p-4 border-b">
                                    <p className="text-3xl font-quranic text-right">{word.arabic}</p>
                                    <p className="text-muted-foreground italic text-right mt-1">{word.transliteration}</p>
                                    <p className="text-foreground/80 text-right mt-2">&quot;{word.meaning}&quot;</p>
                                    <div className="flex justify-end items-center mt-2">
                                         <Button variant="ghost" size="icon" onClick={() => handlePlayAudio(word.arabic, word.id)} disabled={isLoading || authLoading}>
                                            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />)}
                                         </Button>
                                         <Button variant="ghost" size="sm" asChild>
                                            <Link href={{ pathname: '/memorization', query: { text: `${word.arabic}\n\n${word.meaning}` } }}>
                                                <BrainCircuit className="mr-2 h-4 w-4" />
                                                {c.memorize}
                                            </Link>
                                         </Button>
                                    </div>
                                </Card>
                            )})}
                        </div>
                    </AccordionContent>
                </AccordionItem>
                 <AccordionItem value="item-3">
                    <AccordionTrigger className="text-2xl hover:no-underline text-left">{c.iqamahTitle}</AccordionTrigger>
                    <AccordionContent className="space-y-4">
                         <p className="text-lg text-muted-foreground">{c.iqamahContent}</p>
                          <div className="space-y-4">
                             {c.iqamahWords.map((word) => {
                                const isPlaying = playingAudio === word.id;
                                const isLoading = loadingAudio === word.id;
                                return (
                                <Card key={word.id} className="p-4 border-b">
                                    <p className="text-3xl font-quranic text-right">{word.arabic}</p>
                                    <p className="text-muted-foreground italic text-right mt-1">{word.transliteration}</p>
                                    <p className="text-foreground/80 text-right mt-2">&quot;{word.meaning}&quot;</p>
                                    <div className="flex justify-end items-center mt-2">
                                         <Button variant="ghost" size="icon" onClick={() => handlePlayAudio(word.arabic, word.id)} disabled={isLoading || authLoading}>
                                            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />)}
                                         </Button>
                                         <Button variant="ghost" size="sm" asChild>
                                            <Link href={{ pathname: '/memorization', query: { text: `${word.arabic}\n\n${word.meaning}` } }}>
                                                <BrainCircuit className="mr-2 h-4 w-4" />
                                                {c.memorize}
                                            </Link>
                                         </Button>
                                    </div>
                                </Card>
                            )})}
                        </div>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-4">
                    <AccordionTrigger className="text-2xl hover:no-underline text-left">{c.duaTitle}</AccordionTrigger>
                    <AccordionContent className="space-y-4">
                        <p className="text-lg text-muted-foreground">{c.duaContent}</p>
                         <Card className="bg-primary/5">
                            <CardContent className="p-6 space-y-3">
                                <p className="text-3xl font-quranic text-right">{c.dua.arabic}</p>
                                <p className="text-muted-foreground italic text-right">{c.dua.transliteration}</p>
                                <p className="text-foreground/80 text-right mt-2">&quot;{c.dua.meaning}&quot;</p>
                                 <div className="flex justify-end items-center mt-2">
                                     <Button variant="ghost" size="icon" onClick={() => handlePlayAudio(c.dua.arabic, c.dua.id)} disabled={loadingAudio === c.dua.id || authLoading}>
                                        {loadingAudio === c.dua.id ? <Loader2 className="h-5 w-5 animate-spin" /> : (playingAudio === c.dua.id ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />)}
                                     </Button>
                                     <Button variant="ghost" size="sm" asChild>
                                        <Link href={{ pathname: '/memorization', query: { text: `${c.dua.arabic}\n\n${c.dua.meaning}` } }}>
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
