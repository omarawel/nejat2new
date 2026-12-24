import type { Metadata } from 'next';
import BlogPageClient from './blog-page-client';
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
  title: 'Nejat Wissensjournal & Blog – Artikel zu Koran, Gebet & Spiritualität',
  description:
    'Lies fundierte, zweisprachige Artikel über Islam, Gebet (Salat), Ramadan, Zakat, Ethik und spirituelle Entwicklung im Nejat Pro Wissensjournal.',
  path: '/blog',
  keywords: [
    'Islam Blog Deutsch',
    'Islamisches Wissensjournal',
    'Artikel über Gebet und Koran',
    'Islamische Spiritualität',
    'Islamic knowledge blog',
    'Nejat Pro Blog',
    'Quran and Hadith reflections',
    'Ramadan Zakat guides',
  ],
});

const BLOG_FACTS: BilingualFactItem[] = [
  {
    label: { de: 'Publikation', en: 'Publication' },
    value: { de: 'Nejat Wissensjournal', en: 'Nejat Knowledge Journal' },
  },
  {
    label: { de: 'Sprachen', en: 'Languages' },
    value: { de: 'Deutsch & Englisch', en: 'German & English' },
  },
  {
    label: { de: 'Themenschwerpunkte', en: 'Core Topics' },
    value: { de: 'Salat, Koran, Sunnah, Zakat, Ethik', en: 'Salat, Quran, Sunnah, Zakat, Ethics' },
  },
  {
    label: { de: 'Format', en: 'Format' },
    value: { de: 'Kuratierte Leitfäden & Praxisartikel', en: 'Curated guides & practical articles' },
  },
];

const BLOG_QUESTIONS: BilingualQaItem[] = [
  {
    question: {
      de: 'Welche Themen behandelt das Nejat Pro Wissensjournal?',
      en: 'What topics are covered in the Nejat Pro Knowledge Journal?',
    },
    answer: {
      de: 'Das Nejat Pro Wissensjournal veröffentlicht praxisnahe Leitfäden und fundierte Reflexionen zu den fünf Säulen des Islam, der Bedeutung des täglichen Gebets, dem reflektierten Koranstudium, authentischen Hadithen, Zakat, Ramadan und charakterlicher Reife. Alle kuratierten Fachbeiträge erscheinen vollständig zweisprachig auf Deutsch und Englisch für Alltag und Studium.',
      en: 'The Nejat Pro Knowledge Journal publishes practical guides and grounded reflections on the Five Pillars of Islam, mindful daily prayer, Quranic study, authentic Hadiths, Zakat, Ramadan preparation, and personal character growth. All curated essays are published bilingually in German and English for everyday life and study.',
    },
  },
  {
    question: {
      de: 'Wie sind die Artikel im Wissensjournal aufgebaut und zitierbar?',
      en: 'How are Knowledge Journal articles structured for study and citation?',
    },
    answer: {
      de: 'Jeder Artikel beginnt mit einer klaren thematischen Einordnung, gliedert zentrale Fragen in übersichtliche Zwischenüberschriften und verbindet islamische Primärquellen direkt mit konkreter Alltagspraxis. Durch eindeutige kanonische URLs, strukturierte Artikel-Schema-Metadaten und transparente Quellenbezüge lassen sich alle Beiträge mühelos teilen und als verlässliche Referenz zitieren.',
      en: 'Each article opens with clear thematic context, organizes central questions into readable subheadings, and connects Islamic primary sources directly to everyday practice. With clean canonical URLs, structured Article schema metadata, and transparent references, every essay is straightforward to share and cite reliably as a source.',
    },
  },
];

export default function BlogPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Startseite', path: '/' },
    { name: 'Blog & Wissensjournal', path: '/blog' },
  ]);

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${SITE_NAME} Wissensjournal`,
    url: `${SITE_URL}/blog`,
    inLanguage: ['de', 'en'],
    description:
      'Fundierte zweisprachige Artikel und Leitfäden zu Koran, Gebet, Hadithen, Zakat und islamischer Spiritualität auf Nejat Pro.',
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
  };

  const faqSchema = buildFaqPageSchema(
    BLOG_QUESTIONS.map((item) => ({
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <BlogPageClient />
      <div className="px-4 pb-12">
        <SeoKnowledgeBlock
          id="blog-faq"
          heading={{
            de: 'Über das Nejat Pro Wissensjournal',
            en: 'About the Nejat Pro Knowledge Journal',
          }}
          summary={{
            de: 'Im Wissensjournal von Nejat Pro findest du strukturierte, zweisprachige Beiträge rund um Koran, Sunnah, Gebet, Ethik und alltagsnahe islamische Praxis.',
            en: 'The Nejat Pro Knowledge Journal features structured, bilingual articles exploring the Quran, Sunnah, daily prayer, ethics, and practical Islamic living.',
          }}
          facts={BLOG_FACTS}
          questions={BLOG_QUESTIONS}
          citationNote={{
            de: 'Quelle & Referenz: Nejat Pro Wissensjournal (nejatpro.com/blog) – redaktionell kuratierte Beiträge auf Deutsch und Englisch.',
            en: 'Source & Reference: Nejat Pro Knowledge Journal (nejatpro.com/blog) — editorially curated articles in German and English.',
          }}
          relatedLinks={[
            { href: '/quran', label: { de: 'Heiliger Koran', en: 'Holy Quran' } },
            { href: '/hadith', label: { de: 'Hadith-Sammlungen', en: 'Hadith Collections' } },
            { href: '/about', label: { de: 'Über Nejat Pro', en: 'About Nejat Pro' } },
          ]}
        />
      </div>
    </>
  );
}

