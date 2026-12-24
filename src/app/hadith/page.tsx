import HadithPageClient from './hadith-page-client';
import type { Metadata } from 'next';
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
  title: 'Authentische Hadith-Sammlungen – Sahih al-Bukhari, Sahih Muslim & Sunnah',
  description:
    'Durchsuche authentische Hadith-Sammlungen wie Sahih al-Bukhari und Sahih Muslim nach Kapiteln und Themen auf Deutsch, Englisch und Arabisch mit Quellenangaben.',
  path: '/hadith',
  keywords: [
    'Hadith Sammlung Deutsch',
    'Sahih al-Bukhari Deutsch',
    'Sahih Muslim online',
    'Authentische Hadithe suchen',
    'Authentic Hadith collections',
    'Prophetic traditions Sunnah',
    'Hadith grading Sahih Hasan',
    'Daily Hadith',
    'Nejat Pro Hadith',
  ],
});

const HADITH_FACTS: BilingualFactItem[] = [
  {
    label: { de: 'Hauptwerke', en: 'Primary Collections' },
    value: { de: 'Sahih al-Bukhari, Sahih Muslim u. a.', en: 'Sahih al-Bukhari, Sahih Muslim & more' },
  },
  {
    label: { de: 'Sprachen', en: 'Languages' },
    value: { de: 'Arabisch, Deutsch & Englisch', en: 'Arabic, German & English' },
  },
  {
    label: { de: 'Struktur', en: 'Organization' },
    value: { de: 'Bücher, Kapitel & Referenznummern', en: 'Books, chapters & reference numbers' },
  },
  {
    label: { de: 'Verifizierung', en: 'Verification' },
    value: { de: 'Überlieferungsgrad & Quellenangabe', en: 'Authenticity grading & source citation' },
  },
];

const HADITH_QUESTIONS: BilingualQaItem[] = [
  {
    question: {
      de: 'Was ist ein Hadith und warum ist die Sunnah im Islam bedeutsam?',
      en: 'What is a Hadith and why is the Sunnah essential in Islam?',
    },
    answer: {
      de: 'Ein Hadith ist eine dokumentierte Überlieferung von Aussagen, Handlungen oder stillschweigenden Zustimmungen des Propheten Muhammad (ﷺ). Gemeinsam mit dem Heiligen Koran bildet die Sunnah die zweite primäre Quelle des Islam, da sie Gottesdienste wie das Gebet, ethisches Handeln und alltägliche Fragen praktisch erläutert.',
      en: 'A Hadith is a documented narration recording the sayings, actions, or tacit approvals of Prophet Muhammad (ﷺ). Alongside the Holy Quran, the Sunnah serves as the second primary source of Islam, providing practical explanation for acts of worship such as prayer, personal ethics, and daily conduct.',
    },
  },
  {
    question: {
      de: 'Welche klassischen Hadith-Sammlungen gelten als besonders authentisch?',
      en: 'Which classical Hadith collections are considered most authentic?',
    },
    answer: {
      de: 'Unter den sechs großen kanonischen Hadith-Werken (Kutub al-Sitta) nehmen Sahih al-Bukhari und Sahih Muslim den höchsten Rang ein, da beide Gelehrte extrem strenge Kriterien für Überlieferungsketten (Isnad) anlegten. Ergänzt werden sie durch Sunan Abi Dawud, Jami at-Tirmidhi, Sunan an-Nasai, Sunan Ibn Majah sowie Nawawis Vierzig Hadithe.',
      en: 'Among the six canonical Hadith books (Kutub al-Sittah), Sahih al-Bukhari and Sahih Muslim hold the highest status because both compilers enforced rigorous chain-of-narration (Isnad) verification. They are complemented by Sunan Abi Dawud, Jami at-Tirmidhi, Sunan an-Nasai, Sunan Ibn Majah, and Imam al-Nawawi’s Forty Hadith.',
    },
  },
  {
    question: {
      de: 'Was bedeuten die Hadith-Einstufungen Sahih, Hasan und Daif?',
      en: 'What do the Hadith authenticity grades Sahih, Hasan, and Daif mean?',
    },
    answer: {
      de: 'In der klassischen Hadith-Wissenschaft bezeichnet Sahih eine lückenlos und äußerst zuverlässig überlieferte Aussage ohne verborgene Mängel. Hasan steht für eine gute, vertrauenswürdige Überlieferung mit etwas geringerer Gedächtnispräzision eines Überlieferers, während Daif eine schwache Überlieferungskette markiert, die nicht für verbindliche Glaubens- oder Rechtsregeln herangezogen wird.',
      en: 'In classical Hadith methodology, Sahih denotes a rigorously authentic narration with an unbroken chain of trustworthy narrators and no hidden defects. Hasan indicates a sound, acceptable narration with slightly lower narrator precision, while Daif marks a weak chain that scholars do not use to establish binding rulings.',
    },
  },
  {
    question: {
      de: 'Wie finde ich auf Nejat Pro gezielt Hadithe zu bestimmten Themen?',
      en: 'How can I find Hadiths on specific topics on Nejat Pro?',
    },
    answer: {
      de: 'Wähle auf Nejat Pro zunächst eine Hadith-Sammlung oder ein thematisches Buch wie Glaube, Gebet, Charakter oder Bittgebete aus und nutze die Suchfunktion für Stichwörter. Jeder Eintrag zeigt die Referenznummer und den Überlieferungstext, sodass du Zitate sauber nachschlagen, vergleichen und als Favorit speichern kannst.',
      en: 'Choose a Hadith collection or topical book such as faith, prayer, character, or supplications on Nejat Pro, then filter using the keyword search. Every entry displays its clear source reference and narration text so you can verify citations, study systematically, and save key Hadiths to your favorites.',
    },
  },
];

export default function HadithPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Startseite', path: '/' },
    { name: 'Hadith-Sammlungen', path: '/hadith' },
  ]);

  const faqSchema = buildFaqPageSchema(
    HADITH_QUESTIONS.map((item) => ({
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
        <HadithPageClient />
      </Suspense>
      <div className="px-4 pb-12">
        <SeoKnowledgeBlock
          id="hadith-faq"
          heading={{
            de: 'Häufige Fragen zu Hadith-Sammlungen & Authentizität',
            en: 'Frequently Asked Questions About Hadith Collections & Authenticity',
          }}
          summary={{
            de: 'Das Hadith-Archiv auf Nejat Pro bietet strukturierten Zugang zu klassischen Sunnah-Werken mit Buchkapiteln, Quellenreferenzen und Suchfunktion auf Deutsch und Englisch.',
            en: 'The Nejat Pro Hadith archive offers structured access to classical Sunnah collections with chapter browsing, transparent source references, and bilingual search in German and English.',
          }}
          facts={HADITH_FACTS}
          questions={HADITH_QUESTIONS}
          citationNote={{
            de: 'Quelle & Referenz: Nejat Pro Hadith-Archiv (nejatpro.com/hadith) mit strukturierten Verweisen auf klassische Hadith-Sammlungen.',
            en: 'Source & Reference: Nejat Pro Hadith Archive (nejatpro.com/hadith) with structured references to classical Hadith collections.',
          }}
          relatedLinks={[
            { href: '/quran', label: { de: 'Heiliger Koran', en: 'Holy Quran' } },
            { href: '/blog', label: { de: 'Wissensjournal', en: 'Knowledge Journal' } },
            { href: '/about', label: { de: 'Über Nejat Pro', en: 'About Nejat Pro' } },
          ]}
        />
      </div>
    </>
  );
}

