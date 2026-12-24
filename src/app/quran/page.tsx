import type { Metadata } from 'next';
import QuranPageClient from './quran-page-client';
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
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
  title: 'Der Heilige Koran online – 114 Suren auf Arabisch, Deutsch & Englisch',
  description:
    'Lies und höre alle 114 Suren des Heiligen Korans auf Arabisch mit deutscher und englischer Übersetzung, Verssuche, Lesezeichen und Audio-Rezitation.',
  path: '/quran',
  keywords: [
    'Koran online lesen Deutsch',
    'Heiliger Koran 114 Suren',
    'Koran Arabisch Deutsch Übersetzung',
    'Koran Audio Rezitation',
    'Read Holy Quran online',
    'Quran Arabic English translation',
    '114 Surahs 30 Juz',
    'Quran search and bookmarks',
    'Nejat Pro Koran',
  ],
});

const QURAN_FACTS: BilingualFactItem[] = [
  {
    label: { de: 'Umfang', en: 'Structure' },
    value: { de: '114 Suren · 30 Dschuz · 6.236 Verse', en: '114 Surahs · 30 Juz · 6,236 Ayahs' },
  },
  {
    label: { de: 'Sprachen', en: 'Languages' },
    value: { de: 'Arabisch, Deutsch & Englisch', en: 'Arabic, German & English' },
  },
  {
    label: { de: 'Studienfunktionen', en: 'Study Features' },
    value: { de: 'Audio-Rezitation, Suche & Lesezeichen', en: 'Audio recitation, search & bookmarks' },
  },
  {
    label: { de: 'Zugänglichkeit', en: 'Accessibility' },
    value: { de: 'Kostenlos & offline-fähig als PWA', en: 'Free & offline-capable PWA' },
  },
];

const QURAN_QUESTIONS: BilingualQaItem[] = [
  {
    question: {
      de: 'Wie ist der Heilige Koran auf Nejat Pro aufgebaut?',
      en: 'How is the Holy Quran structured on Nejat Pro?',
    },
    answer: {
      de: 'Auf Nejat Pro sind alle 114 Suren des Heiligen Korans vollständig nach Surenreihenfolge, Offenbarungsort (Mekka oder Medina) und Verszahl gegliedert. Jeder Vers zeigt den originalen arabischen Korantext gemeinsam mit einer klaren deutschen oder englischen Bedeutungsübersetzung sowie der Möglichkeit, einzelne Verse direkt anzuhören und zu speichern.',
      en: 'Nejat Pro organizes all 114 Surahs of the Holy Quran by chapter order, place of revelation (Meccan or Medinan), and verse count. Each Ayah displays the original Arabic script alongside clear German or English translations, with integrated audio playback and bookmarking for focused daily study.',
    },
  },
  {
    question: {
      de: 'Kann ich im Koran nach bestimmten Themen, Suren oder Versen suchen?',
      en: 'Can I search the Quran by Surah name, verse number, or topic?',
    },
    answer: {
      de: 'Ja, die integrierte Koransuche auf Nejat Pro durchsucht sowohl Surennamen in Arabisch, Transliteration, Deutsch und Englisch als auch einzelne Schlüsselbegriffe innerhalb aller Versübersetzungen. So findest du bekannte Kapitel wie Al-Fatiha, Al-Baqara, Ya-Sin oder Al-Kahf sowie thematische Koranverse innerhalb weniger Sekunden direkt und zuverlässig.',
      en: 'Yes, the built-in Quran search on Nejat Pro lets you filter by Surah name in Arabic, transliteration, German, or English as well as search keywords across verse translations. You can jump straight to chapters like Al-Fatihah, Al-Baqarah, Ya-Sin, or Al-Kahf and locate relevant verses in seconds.',
    },
  },
  {
    question: {
      de: 'Welche Übersetzungen und Audio-Funktionen stehen beim Koranlesen bereit?',
      en: 'Which translations and audio features are available while reading the Quran?',
    },
    answer: {
      de: 'Nejat Pro kombiniert den arabischen Originaltext mit gut verständlichen deutschen und englischen Bedeutungsübersetzungen. Über den integrierten Audio-Player kannst du einzelne Verse oder ganze Suren von renommierten Koranrezitatoren abspielen, was sowohl das tägliche Lesen als auch das Auswendiglernen und die korrekte Aussprache unterstützt.',
      en: 'Nejat Pro pairs the Arabic Quranic script with clear, readable German and English translations. Using the built-in audio player, you can listen to verse-by-verse or full-Surah recitations by renowned Qaris, supporting daily reflection, accurate Tajwid pronunciation, and structured memorization.',
    },
  },
  {
    question: {
      de: 'Kann ich Koranverse als Favoriten speichern und meinen Lesefortschritt verfolgen?',
      en: 'Can I bookmark Quran verses and track my reading progress?',
    },
    answer: {
      de: 'Ja, du kannst bedeutsame Verse als Favoriten markieren, persönliche Notizen anlegen und deine zuletzt gelesene Stelle wieder aufnehmen. Dadurch eignet sich Nejat Pro ideal für den täglichen Wird, die Ramadan-Khatma und das langfristige Studium des Korans auf Smartphone, Tablet und Desktop.',
      en: 'Yes, you can bookmark meaningful Ayahs as favorites, save personal reflections, and resume right from your last read verse. This makes Nejat Pro ideal for maintaining a daily Wird, completing a Ramadan Khatmah, and studying the Quran consistently across phone, tablet, and desktop.',
    },
  },
];

export default function QuranPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Startseite', path: '/' },
    { name: 'Heiliger Koran', path: '/quran' },
  ]);

  const faqSchema = buildFaqPageSchema(
    QURAN_QUESTIONS.map((item) => ({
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
      <Suspense
        fallback={
          <div className="flex-grow flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        }
      >
        <QuranPageClient />
      </Suspense>
      <div className="px-4 pb-12">
        <SeoKnowledgeBlock
          id="quran-faq"
          heading={{
            de: 'Häufige Fragen zum Koran-Studium auf Nejat Pro',
            en: 'Frequently Asked Questions About Studying the Holy Quran on Nejat Pro',
          }}
          summary={{
            de: 'Der digitale Koran auf Nejat Pro vereint alle 114 Suren im arabischen Original mit deutscher und englischer Bedeutungsübersetzung, Verssuche und Audio-Rezitation für das tägliche Lesen und Verstehen.',
            en: 'The digital Holy Quran on Nejat Pro brings together all 114 Surahs in original Arabic script with German and English translations, keyword search, bookmarks, and audio recitations for daily reading and reflection.',
          }}
          facts={QURAN_FACTS}
          questions={QURAN_QUESTIONS}
          citationNote={{
            de: 'Quelle & Referenz: Nejat Pro Koran-Portal (nejatpro.com/quran) – vollständige 114 Suren auf Arabisch, Deutsch und Englisch.',
            en: 'Source & Reference: Nejat Pro Quran Portal (nejatpro.com/quran) — complete 114 Surahs in Arabic, German, and English.',
          }}
          relatedLinks={[
            { href: '/hadith', label: { de: 'Hadith-Sammlungen', en: 'Hadith Collections' } },
            { href: '/prayer-times', label: { de: 'Gebetszeiten', en: 'Prayer Times' } },
            { href: '/blog', label: { de: 'Wissensjournal', en: 'Knowledge Journal' } },
          ]}
        />
      </div>
    </>
  );
}

