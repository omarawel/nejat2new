import type { Metadata } from 'next';
import AzanPageClient from './azan-page-client';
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
  title: 'Azan & Iqamah – Gebetsruf, Text, Bedeutung & Push-Alarm',
  description:
    'Lerne Wortlaut, arabische Aussprache, Bedeutung und Sunnah-Etikette von Azan und Iqamah und aktiviere zuverlässige Azan-Push-Benachrichtigungen.',
  path: '/azan',
  keywords: [
    'Azan Text Deutsch',
    'Adhan Bedeutung',
    'Iqamah Text und Übersetzung',
    'Islamischer Gebetsruf',
    'Azan Push Benachrichtigung',
    'Adhan and Iqamah meaning',
    'Call to prayer Arabic transliteration',
    'Dua after Adhan',
    'Nejat Pro Azan',
  ],
});

const AZAN_FACTS: BilingualFactItem[] = [
  {
    label: { de: 'Azan (Gebetsruf)', en: 'Adhan (Call to Prayer)' },
    value: { de: 'Ankündigung der Gebetszeit', en: 'Announcement of prayer time' },
  },
  {
    label: { de: 'Iqamah', en: 'Iqamah' },
    value: { de: 'Aufruf zum unmittelbaren Gebetsbeginn', en: 'Call to commence prayer immediately' },
  },
  {
    label: { de: 'Fadschr-Besonderheit', en: 'Fajr Addition' },
    value: { de: 'As-salatu khairun minan-naum', en: 'As-salatu khairun minan-nawm' },
  },
  {
    label: { de: 'Audio & Erinnerungen', en: 'Audio & Alerts' },
    value: { de: 'Muezzin-Rezitationen & Web Push', en: 'Muezzin recitations & Web Push' },
  },
];

const AZAN_QUESTIONS: BilingualQaItem[] = [
  {
    question: {
      de: 'Was ist der Unterschied zwischen Azan und Iqamah im Islam?',
      en: 'What is the difference between Adhan and Iqamah in Islam?',
    },
    answer: {
      de: 'Der Azan ist der öffentliche Gebetsruf, der den Eintritt einer der fünf täglichen Gebetszeiten ankündigt und Muslime zum Gebet einlädt. Die Iqamah wird unmittelbar vor dem Beginn des Gemeinschaftsgebets gesprochen, fordert die Betenden zum Aufstellen in geschlossenen Reihen auf und enthält zusätzlich die Formel Qad qamatis-salah.',
      en: 'The Adhan is the public call to prayer announcing that one of the five daily prayer times has entered and inviting believers to worship. The Iqamah is recited immediately before congregational prayer starts, signaling worshippers to stand in straight rows and adding the phrase Qad qamatis-salah.',
    },
  },
  {
    question: {
      de: 'Wie antwortet man nach der Sunnah auf den Gebetsruf (Azan)?',
      en: 'How should a Muslim respond to the Adhan according to the Sunnah?',
    },
    answer: {
      de: 'Nach authentischer Überlieferung wiederholt der Zuhörer die Worte des Muezzins leise mit. Lediglich bei den Rufen Hayya alas-salah und Hayya alal-falah spricht man La hawla wa la quwwata illa billah. Im Anschluss sendet man Segenswünsche auf den Propheten Muhammad (ﷺ) und spricht das überlieferte Bittgebet nach dem Azan.',
      en: 'According to authentic prophetic tradition, the listener softly repeats the phrases of the Muezzin. Only upon hearing Hayya alas-salah and Hayya alal-falah does one respond with La hawla wa la quwwata illa billah. Afterward, one sends blessings upon Prophet Muhammad (ﷺ) and recites the established supplication after the Adhan.',
    },
  },
  {
    question: {
      de: 'Welche Besonderheit gibt es beim Azan für das Fadschr-Gebet?',
      en: 'What is unique about the Adhan for the Fajr dawn prayer?',
    },
    answer: {
      de: 'Beim Gebetsruf zum Morgengebet Fadschr fügt der Muezzin nach Hayya alal-falah zweimal den Satz As-salatu khairun minan-naum hinzu, was bedeutet: Das Gebet ist besser als der Schlaf. Diese überlieferte Ergänzung erinnert Gläubige zu Tagesanbruch daran, den Schlaf für das gemeinsame Gedenken Allahs zu verlassen.',
      en: 'During the Fajr dawn call to prayer, the Muezzin adds the phrase As-salatu khairun minan-nawm twice after Hayya alal-falah, meaning prayer is better than sleep. This established addition reminds believers at daybreak to rise from rest and begin the morning with remembrance of Allah.',
    },
  },
  {
    question: {
      de: 'Wie funktionieren Azan-Push-Benachrichtigungen auf Nejat Pro?',
      en: 'How do background Adhan push notifications work on Nejat Pro?',
    },
    answer: {
      de: 'Nejat Pro nutzt standardisierte Web-Push-Benachrichtigungen über einen registrierten Service Worker. Sobald du deinen Standort festlegst und den Azan-Alarm aktivierst, plant der Server deine fünf täglichen Gebetszeiten automatisch im Hintergrund. Dadurch erscheinen Erinnerungen pünktlich auf dem Sperrbildschirm, selbst wenn dein Browser oder die PWA geschlossen ist.',
      en: 'Nejat Pro uses standard Web Push notifications powered by a registered service worker. Once you set your city and enable Adhan alerts, the server automatically schedules your five daily prayer times in the background so timely reminders appear on your lock screen even when the browser or PWA is closed.',
    },
  },
];

export default function AzanPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Startseite', path: '/' },
    { name: 'Azan & Iqamah', path: '/azan' },
  ]);

  const faqSchema = buildFaqPageSchema(
    AZAN_QUESTIONS.map((item) => ({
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
      <AzanPageClient />
      <div className="px-4 pb-12">
        <SeoKnowledgeBlock
          id="azan-faq"
          heading={{
            de: 'Fragen & Antworten zu Azan, Iqamah und dem Gebetsruf',
            en: 'Questions & Answers About Adhan, Iqamah, and the Call to Prayer',
          }}
          summary={{
            de: 'Der Azan strukturiert den spirituellen Rhythmus jedes Tages im Islam. Nejat Pro stellt den vollständigen arabischen Wortlaut, die Transliteration, deutsche und englische Übersetzungen sowie zuverlässige Gebetsbenachrichtigungen an einem Ort bereit.',
            en: 'The Adhan anchors the daily spiritual rhythm of Islam. Nejat Pro provides the full Arabic wording, transliteration, German and English translations, Sunnah response etiquette, and reliable prayer alerts in one structured reference.',
          }}
          facts={AZAN_FACTS}
          questions={AZAN_QUESTIONS}
          citationNote={{
            de: 'Quelle & Referenz: Nejat Pro Azan- & Iqamah-Leitfaden (nejatpro.com/azan) auf Grundlage authentischer Sunnah-Überlieferungen.',
            en: 'Source & Reference: Nejat Pro Adhan & Iqamah Guide (nejatpro.com/azan) based on authentic Sunnah narrations.',
          }}
          relatedLinks={[
            { href: '/prayer-times', label: { de: 'Gebetszeiten', en: 'Prayer Times' } },
            { href: '/compass', label: { de: 'Qibla-Kompass', en: 'Qibla Compass' } },
            { href: '/hadith', label: { de: 'Hadith-Sammlungen', en: 'Hadith Collections' } },
          ]}
        />
      </div>
    </>
  );
}

