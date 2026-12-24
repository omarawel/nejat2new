import type { Metadata } from 'next';
import { PrayerTimesComponent } from './prayer-times-component';
import {
  buildBreadcrumbSchema,
  buildFaqPageSchema,
  buildPageMetadata,
} from '@/lib/seo';
import {
  SeoKnowledgeBlock,
  type BilingualFactItem,
  type BilingualQaItem,
} from '@/components/seo-knowledge-block';

export const metadata: Metadata = buildPageMetadata({
  title: 'Gebetszeiten & Salat-Zeiten weltweit | Islamic Prayer Times',
  description:
    'Aktuelle islamische Gebetszeiten (Fadschr, Dhuhr, Asr, Maghrib, Ischa) weltweit mit GPS, MWL/ISNA/DITIB-Methoden und automatischem Azan-Push-Alarm.',
  path: '/prayer-times',
  keywords: [
    'Gebetszeiten heute',
    'Islamische Gebetszeiten',
    'Salat Zeiten Deutschland',
    'Fadschr Dhuhr Asr Maghrib Ischa',
    'Islamic prayer times',
    'Daily Salah timetable',
    'Prayer times calculation method',
    'MWL ISNA Umm al-Qura prayer times',
    'Nejat Pro Gebetszeiten',
  ],
});

const PRAYER_FACTS: BilingualFactItem[] = [
  {
    label: { de: 'Tägliche Pflichtgebete', en: 'Daily Obligatory Prayers' },
    value: { de: '5 Gebete (Fadschr bis Ischa)', en: '5 Prayers (Fajr to Isha)' },
  },
  {
    label: { de: 'Standortbestimmung', en: 'Location Detection' },
    value: { de: 'GPS & weltweite Stadtsuche', en: 'GPS & worldwide city search' },
  },
  {
    label: { de: 'Berechnungsmethoden', en: 'Calculation Methods' },
    value: { de: 'MWL, ISNA, Ägypten, Mekka, Türkei', en: 'MWL, ISNA, Egypt, Makkah, Turkey' },
  },
  {
    label: { de: 'Benachrichtigungen', en: 'Notifications' },
    value: { de: 'Hintergrund-Azan via Web Push', en: 'Background Adhan via Web Push' },
  },
];

const PRAYER_QUESTIONS: BilingualQaItem[] = [
  {
    question: {
      de: 'Wie berechnet Nejat Pro die täglichen islamischen Gebetszeiten?',
      en: 'How does Nejat Pro calculate daily Islamic prayer times?',
    },
    answer: {
      de: 'Nejat Pro ermittelt die fünf täglichen Gebetszeiten Fadschr, Dhuhr, Asr, Maghrib und Ischa anhand deiner exakten geografischen Koordinaten oder deiner gewählten Stadt. Du kannst anerkannte astronomische Berechnungsmethoden wie die Muslim World League, ISNA, Umm al-Qura, Ägypten oder die türkische Methode sowie die Rechtsschule für Asr flexibel einstellen.',
      en: 'Nejat Pro calculates the five daily prayer times—Fajr, Dhuhr, Asr, Maghrib, and Isha—using your exact geographic coordinates or selected city. Users can choose recognized astronomical conventions including the Muslim World League, ISNA, Umm al-Qura, Egyptian General Authority, or Turkish Diyanet along with their preferred juristic Asr setting.',
    },
  },
  {
    question: {
      de: 'Wann finden die fünf Pflichtgebete (Salat) im Tagesverlauf statt?',
      en: 'When do the five obligatory daily prayers (Salat) take place?',
    },
    answer: {
      de: 'Fadschr beginnt mit der echten Morgendämmerung und endet vor Sonnenaufgang. Dhuhr startet unmittelbar nach dem Sonnenhöchststand am Mittag, gefolgt von Asr am Nachmittag, sobald der Schatten die vorgeschriebene Länge erreicht. Maghrib beginnt direkt nach Sonnenuntergang und Ischa tritt mit dem Verschwinden der Abendröte bei vollständiger Dunkelheit ein.',
      en: 'Fajr begins at true dawn and concludes before sunrise. Dhuhr starts immediately after the sun passes its zenith at midday, followed by Asr in the afternoon once an object’s shadow reaches the prescribed ratio. Maghrib enters right after sunset, and Isha begins once evening twilight disappears into night.',
    },
  },
  {
    question: {
      de: 'Wie aktiviere ich automatische Azan-Benachrichtigungen für mein Gerät?',
      en: 'How do I enable automatic Adhan notifications on my device?',
    },
    answer: {
      de: 'Wähle auf dieser Seite zuerst deine Stadt oder aktiviere GPS und schalte anschließend die Push-Benachrichtigungen ein. Nejat Pro synchronisiert deinen persönlichen Gebetsplan mit dem Push-Server, sodass dich der Azan auch bei geschlossener Web-App auf Android, Desktop und installierten iOS-PWAs zuverlässig an jedes Gebet erinnert.',
      en: 'Select your city or allow GPS detection on this page, then enable prayer push notifications. Nejat Pro synchronizes your personalized prayer schedule with its background push service so Adhan alerts reliably remind you for each prayer on Android, desktop browsers, and installed iOS home-screen web apps even when closed.',
    },
  },
  {
    question: {
      de: 'Warum können sich Gebetszeiten zwischen verschiedenen Apps leicht unterscheiden?',
      en: 'Why can Islamic prayer times differ slightly between apps?',
    },
    answer: {
      de: 'Abweichungen von wenigen Minuten entstehen fast immer durch unterschiedliche Dämmerungswinkel für Fadschr und Ischa sowie durch die Wahl zwischen Standard-Asr (Schafi, Maliki, Hanbali) und Hanafi-Asr. Indem du in Nejat Pro dieselbe Berechnungsmethode wie deine lokale Moschee auswählst, stimmen die angezeigten Gebetszeiten exakt mit deiner Gemeinde überein.',
      en: 'Differences of a few minutes usually result from varying twilight depression angles for Fajr and Isha or the choice between Standard Asr (Shafi, Maliki, Hanbali) and Hanafi Asr. Selecting the same calculation method used by your local mosque inside Nejat Pro aligns your timetable accurately with your community.',
    },
  },
];

export default function PrayerTimesPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Startseite', path: '/' },
    { name: 'Gebetszeiten', path: '/prayer-times' },
  ]);

  const faqSchema = buildFaqPageSchema(
    PRAYER_QUESTIONS.map((item) => ({
      question: item.question.de,
      answer: item.answer.de,
    }))
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <PrayerTimesComponent />
      <div className="px-4 pb-12">
        <SeoKnowledgeBlock
          id="prayer-times-faq"
          heading={{
            de: 'Häufige Fragen zu islamischen Gebetszeiten & Berechnungsmethoden',
            en: 'Frequently Asked Questions About Islamic Prayer Times & Calculation Methods',
          }}
          summary={{
            de: 'Die Gebetszeiten auf Nejat Pro verbinden präzise astronomische Sonnenwinkel mit globalen islamischen Konventionen. So erhältst du für jede Stadt der Welt verlässliche Zeiten für Fadschr, Dhuhr, Asr, Maghrib und Ischa inklusive optionaler Hintergrund-Benachrichtigungen.',
            en: 'Nejat Pro prayer times combine precise astronomical solar angles with recognized global Islamic conventions. This delivers reliable daily schedules for Fajr, Dhuhr, Asr, Maghrib, and Isha in any city worldwide, complete with optional background push reminders.',
          }}
          facts={PRAYER_FACTS}
          questions={PRAYER_QUESTIONS}
          citationNote={{
            de: 'Quelle & Referenz: Nejat Pro Gebetszeiten-Rechner (nejatpro.com/prayer-times) – astronomische Berechnung nach globalen islamischen Standards.',
            en: 'Source & Reference: Nejat Pro Prayer Times Calculator (nejatpro.com/prayer-times) — astronomical calculation following global Islamic standards.',
          }}
          relatedLinks={[
            { href: '/azan', label: { de: 'Azan & Iqamah', en: 'Adhan & Iqamah' } },
            { href: '/compass', label: { de: 'Qibla-Kompass', en: 'Qibla Compass' } },
            { href: '/quran', label: { de: 'Heiliger Koran', en: 'Holy Quran' } },
          ]}
        />
      </div>
    </>
  );
}

