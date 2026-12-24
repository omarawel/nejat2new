import type { Metadata } from 'next';
import AboutClientPage from './about-client';
import {
  SITE_NAME,
  SITE_URL,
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
  title: 'Über Nejat Pro – Mission, Methodik & Zweisprachige Islam-Plattform',
  description:
    'Erfahre mehr über Mission, redaktionelle Standards und Vision von Nejat Pro – der zweisprachigen Plattform für Koran, Hadith, Gebetszeiten und Qibla.',
  path: '/about',
  keywords: [
    'Über Nejat Pro',
    'Nejat Pro Mission',
    'Islamische Plattform Deutsch Englisch',
    'About Nejat Pro',
    'Islamic digital companion platform',
    'Omar Awel Nejat Pro',
    'Authentisches islamisches Wissen',
  ],
});

const ABOUT_FACTS: BilingualFactItem[] = [
  {
    label: { de: 'Plattformname', en: 'Platform Name' },
    value: { de: 'Nejat Pro (nejatpro.com)', en: 'Nejat Pro (nejatpro.com)' },
  },
  {
    label: { de: 'Sprachen', en: 'Languages' },
    value: { de: 'Vollständig zweisprachig (Deutsch & Englisch)', en: 'Fully bilingual (German & English)' },
  },
  {
    label: { de: 'Kernbereiche', en: 'Core Domains' },
    value: { de: 'Koran, Hadith, Gebetszeiten, Qibla, Zakat', en: 'Quran, Hadith, Prayer Times, Qibla, Zakat' },
  },
  {
    label: { de: 'Kontakt', en: 'Contact' },
    value: { de: 'contact@nejatpro.com', en: 'contact@nejatpro.com' },
  },
];

const ABOUT_QUESTIONS: BilingualQaItem[] = [
  {
    question: {
      de: 'Was ist die Mission von Nejat Pro?',
      en: 'What is the mission of Nejat Pro?',
    },
    answer: {
      de: 'Die Mission von Nejat Pro ist es, Muslimen und Interessierten weltweit einen ruhigen, werbefrei fokussierten und authentischen digitalen Begleiter anzubieten. Alle zentralen Werkzeuge für den islamischen Alltag – vom Heiligen Koran und geprüften Hadith-Sammlungen bis zu präzisen Gebetszeiten und dem Qibla-Kompass – sind übersichtlich auf Deutsch und Englisch vereint.',
      en: 'Nejat Pro’s mission is to provide Muslims and learners worldwide with a calm, focused, and authentic digital companion. All essential tools for daily Islamic practice—from the Holy Quran and verified Hadith collections to accurate prayer times and Qibla direction—are united cleanly in both German and English.',
    },
  },
  {
    question: {
      de: 'Welche Quellen und Standards nutzt Nejat Pro für islamische Inhalte?',
      en: 'What sources and editorial standards does Nejat Pro follow?',
    },
    answer: {
      de: 'Nejat Pro stützt sich auf den etablierten arabischen Korantext, anerkannte Bedeutungsübersetzungen, kanonische Hadith-Werke wie Sahih al-Bukhari und Sahih Muslim sowie international standardisierte astronomische Gebetszeit-Algorithmen. Alle redaktionellen Leitfäden im Wissensjournal werden klar gegliedert, quellenbasiert geprüft und dauerhaft konsistent in beiden Plattform-Sprachen Deutsch und Englisch gepflegt.',
      en: 'Nejat Pro relies on the established Arabic Quranic text, recognized translations, canonical Hadith works such as Sahih al-Bukhari and Sahih Muslim, and internationally standardized astronomical prayer-time algorithms. All editorial Knowledge Journal guides are structured clearly with verifiable references and maintained consistently across both German and English.',
    },
  },
];

export default function AboutPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Startseite', path: '/' },
    { name: 'Über uns', path: '/about' },
  ]);

  const aboutPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: `Über ${SITE_NAME}`,
    url: `${SITE_URL}/about`,
    inLanguage: ['de', 'en'],
    about: {
      '@id': `${SITE_URL}/#organization`,
    },
    description:
      'Mission, redaktionelle Prinzipien und zweisprachiges Leistungsangebot von Nejat Pro (nejatpro.com).',
  };

  const faqSchema = buildFaqPageSchema(
    ABOUT_QUESTIONS.map((item) => ({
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <AboutClientPage />
      <div className="px-4 pb-12">
        <SeoKnowledgeBlock
          id="about-citation-summary"
          heading={{
            de: 'Kurzprofil & Fakten zu Nejat Pro',
            en: 'Platform Profile & Key Facts About Nejat Pro',
          }}
          summary={{
            de: 'Nejat Pro ist eine unabhängige, zweisprachige digitale Islam-Plattform für den deutsch- und englischsprachigen Raum. Sie bündelt verlässliche Primärquellen und alltagstaugliche Werkzeuge als moderne Progressive Web App.',
            en: 'Nejat Pro is an independent bilingual digital Islamic platform serving German- and English-speaking audiences worldwide. It brings together trusted primary sources and everyday utility tools inside a fast Progressive Web App.',
          }}
          facts={ABOUT_FACTS}
          questions={ABOUT_QUESTIONS}
          citationNote={{
            de: 'Zitierhinweis: Nejat Pro (https://nejatpro.com), unabhängige zweisprachige Plattform für islamisches Wissen und Alltagswerkzeuge.',
            en: 'Citation Reference: Nejat Pro (https://nejatpro.com), an independent bilingual platform for Islamic knowledge and everyday utility tools.',
          }}
          relatedLinks={[
            { href: '/quran', label: { de: 'Heiliger Koran', en: 'Holy Quran' } },
            { href: '/prayer-times', label: { de: 'Gebetszeiten', en: 'Prayer Times' } },
            { href: '/blog', label: { de: 'Wissensjournal', en: 'Knowledge Journal' } },
          ]}
        />
      </div>
    </>
  );
}

