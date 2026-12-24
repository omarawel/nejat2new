import type { Metadata } from 'next';
import type { ReactNode } from 'react';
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
  title: 'Zakat-Rechner online – Nisab & 2,5 % Zakat einfach berechnen',
  description:
    'Berechne deine jährliche Zakat (2,5 %) auf Bargeld, Guthaben, Gold, Silber und Anlagen mit Gold-/Silber-Nisab und Schuldenabzug kostenlos auf Nejat Pro.',
  path: '/zakat-calculator',
  keywords: [
    'Zakat Rechner online',
    'Zakat berechnen Deutsch',
    'Nisab Grenze Gold Silber',
    '2,5 Prozent Zakat',
    'Zakat calculator online',
    'How to calculate Zakat',
    'Nisab threshold gold silver',
    'Islamic charity Zakat',
    'Nejat Pro Zakat Rechner',
  ],
});

const ZAKAT_FACTS: BilingualFactItem[] = [
  {
    label: { de: 'Standard-Zakat-Satz', en: 'Standard Zakat Rate' },
    value: { de: '2,5 % des zakatpflichtigen Nettovermögens', en: '2.5% of eligible net wealth' },
  },
  {
    label: { de: 'Gold-Nisab', en: 'Gold Nisab' },
    value: { de: '85 Gramm Feingold', en: '85 grams of pure gold' },
  },
  {
    label: { de: 'Silber-Nisab', en: 'Silver Nisab' },
    value: { de: '595 Gramm Feinsilber', en: '595 grams of pure silver' },
  },
  {
    label: { de: 'Haltefrist (Hawl)', en: 'Holding Period (Hawl)' },
    value: { de: '1 vollständiges islamisches Mondjahr', en: '1 complete Islamic lunar year' },
  },
];

const ZAKAT_QUESTIONS: BilingualQaItem[] = [
  {
    question: {
      de: 'Wie berechnet man die jährliche Zakat auf Vermögen korrekt?',
      en: 'How do you accurately calculate annual Zakat on wealth?',
    },
    answer: {
      de: 'Addiere zunächst alle zakatpflichtigen Vermögenswerte wie Bargeld, Giro- und Sparkonten, Gold, Silber, Handelswaren sowie relevante Aktienanteile und ziehe kurzfristig fällige Schulden ab. Liegt das verbleibende Nettovermögen über ein volles islamisches Mondjahr (Hawl) mindestens auf Höhe des Nisab, beträgt deine jährliche Zakat exakt 2,5 Prozent dieses Betrags.',
      en: 'Add all zakatable assets including cash, bank savings, gold, silver, business inventory, and qualifying investments, then subtract immediately due short-term liabilities. If your remaining net wealth stays at or above the Nisab threshold for one full Islamic lunar year (Hawl), your annual Zakat obligation equals exactly 2.5 percent.',
    },
  },
  {
    question: {
      de: 'Was ist der Nisab und wann nutzt man den Gold- oder Silber-Wert?',
      en: 'What is the Nisab threshold and should you use gold or silver?',
    },
    answer: {
      de: 'Der Nisab ist die im Islam festgelegte Mindestvermögensgrenze, ab der die Zakat-Pflicht einsetzt. Er entspricht dem aktuellen Marktwert von 85 Gramm reinem Gold oder 595 Gramm reinem Silber. Viele Gelehrte empfehlen den niedrigeren Silber-Nisab als vorsichtigeren Maßstab zugunsten Bedürftiger, während andere den Gold-Nisab heranziehen.',
      en: 'Nisab is the minimum wealth threshold required before Zakat becomes obligatory, equal to the current market value of either 85 grams of pure gold or 595 grams of pure silver. Many scholars recommend the lower silver standard to maximize benefit for the poor, while others rely on the gold benchmark.',
    },
  },
  {
    question: {
      de: 'Welche Vermögenswerte sind von der Zakat ausgenommen?',
      en: 'Which personal assets are exempt from Zakat?',
    },
    answer: {
      de: 'Gegenstände des persönlichen Grundbedarfs sind nicht zakatpflichtig. Dazu zählen das selbst bewohnte Eigenheim, private Kleidung, Haushaltsmöbel, das privat genutzte Fahrzeug sowie Werkzeuge oder Geräte, die unmittelbar zur Berufsausübung dienen. Zakat fällt ausschließlich auf produktives oder angespartes Vermögen jenseits des laufenden Grundbedarfs an.',
      en: 'Items used for essential personal living are exempt from Zakat. These include your primary residence, everyday clothing, household furniture, personal transportation, and tools or equipment used directly to earn a livelihood. Zakat applies strictly to surplus savings, precious metals, and productive trade or investment wealth.',
    },
  },
  {
    question: {
      de: 'Wer darf gemäß dem Heiligen Koran Zakat empfangen?',
      en: 'Who is eligible to receive Zakat according to the Holy Quran?',
    },
    answer: {
      de: 'In Sure At-Tauba (9:60) nennt der Heilige Koran acht festgelegte Empfängergruppen für Zakat: Bedürftige (Fuqara), Arme (Masakin), Zakat-Verwalter, Menschen, deren Herzen gewonnen werden sollen, zur Befreiung aus Unfreiheit, überschuldete Personen, Zwecke auf dem Wege Allahs sowie hilfsbedürftige Reisende fern ihrer Heimat.',
      en: 'In Surah At-Tawbah (9:60), the Holy Quran specifies eight eligible categories of Zakat recipients: the poor (Fuqara), the needy (Masakin), Zakat administrators, those whose hearts are to be reconciled, freeing those in bondage, the overburdened in debt, causes in the path of Allah, and stranded travelers.',
    },
  },
];

export default function ZakatCalculatorLayout({
  children,
}: {
  children: ReactNode;
}) {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Startseite', path: '/' },
    { name: 'Zakat-Rechner', path: '/zakat-calculator' },
  ]);

  const faqSchema = buildFaqPageSchema(
    ZAKAT_QUESTIONS.map((item) => ({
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
      {children}
      <div className="px-4 pb-12">
        <SeoKnowledgeBlock
          id="zakat-faq"
          heading={{
            de: 'Häufige Fragen zum Zakat-Rechner & Nisab-Wert',
            en: 'Frequently Asked Questions About the Zakat Calculator & Nisab Threshold',
          }}
          summary={{
            de: 'Der kostenlose Zakat-Rechner von Nejat Pro hilft dir dabei, Bargeld, Ersparnisse, Gold, Silber, Investitionen und abzugsfähige Verbindlichkeiten strukturiert zu erfassen und deinen exakten 2,5-%-Beitrag nach Nisab-Prüfung zu ermitteln.',
            en: 'The free Nejat Pro Zakat Calculator helps you organize cash, bank savings, gold, silver, investments, and deductible debts to verify the Nisab threshold and compute your exact 2.5% annual Zakat contribution.',
          }}
          facts={ZAKAT_FACTS}
          questions={ZAKAT_QUESTIONS}
          citationNote={{
            de: 'Quelle & Referenz: Nejat Pro Zakat-Rechner (nejatpro.com/zakat-calculator) – Standardformel 2,5 % nach Nisab (85 g Gold / 595 g Silber) und Sure 9:60.',
            en: 'Source & Reference: Nejat Pro Zakat Calculator (nejatpro.com/zakat-calculator) — standard 2.5% formula based on Nisab (85g gold / 595g silver) and Quran 9:60.',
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
