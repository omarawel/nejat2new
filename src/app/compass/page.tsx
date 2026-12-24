import type { Metadata } from 'next';
import CompassPageClient from './compass-page-client';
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
  title: 'Qibla-Kompass online – Genaue Gebetsrichtung nach Mekka finden',
  description:
    'Bestimme die exakte Qibla-Richtung zur Kaaba in Mekka per GPS und Kompasssensor. Mit präziser Gradzahl, Entfernung und Ausrichtungshilfe weltweit.',
  path: '/compass',
  keywords: [
    'Qibla Kompass online',
    'Gebetsrichtung Mekka finden',
    'Qibla Richtung Deutschland',
    'Kaaba Kompass GPS',
    'Qibla finder online',
    'Qibla direction from my location',
    'Mecca bearing and distance',
    'Nejat Pro Qibla Kompass',
  ],
});

const QIBLA_FACTS: BilingualFactItem[] = [
  {
    label: { de: 'Zielkoordinaten', en: 'Target Coordinates' },
    value: { de: 'Kaaba, Mekka (21,4225° N, 39,8262° E)', en: 'Kaaba, Mecca (21.4225° N, 39.8262° E)' },
  },
  {
    label: { de: 'Berechnungsgrundlage', en: 'Calculation Formula' },
    value: { de: 'Großkreis-Navigation (Sphärische Trigonometrie)', en: 'Great-circle bearing (Spherical trigonometry)' },
  },
  {
    label: { de: 'Sensoren', en: 'Sensors' },
    value: { de: 'GPS-Standort & Geräte-Magnetometer', en: 'GPS coordinates & device magnetometer' },
  },
  {
    label: { de: 'Typische Qibla in DACH', en: 'Typical Bearing in DACH' },
    value: { de: 'ca. 125°–137° (Südosten)', en: 'approx. 125°–137° (Southeast)' },
  },
];

const QIBLA_QUESTIONS: BilingualQaItem[] = [
  {
    question: {
      de: 'Wie berechnet der Nejat Pro Qibla-Kompass die genaue Richtung nach Mekka?',
      en: 'How does the Nejat Pro Qibla Compass calculate the exact direction to Mecca?',
    },
    answer: {
      de: 'Der Qibla-Kompass nutzt deinen GPS-Standort und berechnet über sphärische Trigonometrie den kürzesten Großkreiswinkel (Orthodrome) zur Kaaba in Mekka bei 21,4225° Nord und 39,8262° Ost. Anschließend zeigt er sowohl die präzise Kompass-Gradzahl ab geografisch Nord als auch die exakte Luftlinienentfernung in Kilometern an.',
      en: 'The Qibla Compass reads your GPS coordinates and applies spherical trigonometry to compute the shortest great-circle bearing to the Kaaba in Mecca at 21.4225° N, 39.8262° E. It then displays both the exact clockwise angle from true north and the straight-line distance in kilometers.',
    },
  },
  {
    question: {
      de: 'Wie kalibriere ich mein Smartphone für eine möglichst präzise Qibla-Anzeige?',
      en: 'How do I calibrate my smartphone for the most accurate Qibla reading?',
    },
    answer: {
      de: 'Halte dein Smartphone flach und waagerecht in der Hand und entferne dich von Metallmöbeln, Lautsprechern oder magnetischen Handyhüllen. Falls die Kompassnadel springt, bewege das Gerät einige Sekunden lang in einer liegenden Acht in der Luft, damit der integrierte Magnetometer-Sensor seine Nordausrichtung neu kalibriert.',
      en: 'Hold your smartphone flat and level while keeping away from metal desks, speakers, or magnetic phone cases. If the compass needle drifts, move your device smoothly in a figure-eight motion for a few seconds so the internal magnetometer sensor recalibrates accurately toward north.',
    },
  },
  {
    question: {
      de: 'In welcher Himmelsrichtung liegt die Qibla von Deutschland, Österreich und der Schweiz aus?',
      en: 'Which compass direction is the Qibla from Germany, Austria, and Switzerland?',
    },
    answer: {
      de: 'Von Deutschland, Österreich und der Schweiz aus liegt die Qibla stets in südöstlicher Richtung zwischen etwa 125° und 137° bezogen auf geografisch Nord. Beispielsweise beträgt der exakte Winkel in Berlin rund 136°, in München etwa 130°, in Wien rund 137° und in Zürich ungefähr 124°.',
      en: 'From Germany, Austria, and Switzerland, the Qibla consistently points southeast between roughly 125° and 137° clockwise from true north. For reference, the exact bearing is approximately 136° in Berlin, 130° in Munich, 137° in Vienna, and 124° in Zurich.',
    },
  },
  {
    question: {
      de: 'Funktioniert der Qibla-Finder auch auf Geräten ohne eingebauten Kompasssensor?',
      en: 'Does the Qibla Finder still work on devices without a compass sensor?',
    },
    answer: {
      de: 'Ja, selbst auf Desktop-Computern oder Geräten ohne Magnetometer berechnet Nejat Pro zuverlässig die exakte Qibla-Gradzahl und die Entfernung zur Kaaba für deinen Standort. Mit diesem Winkel kannst du die Gebetsrichtung problemlos anhand einer Karte, der Sonnenposition oder eines physischen Kompasses bestimmen.',
      en: 'Yes, even on desktop computers or devices lacking a magnetometer, Nejat Pro accurately calculates the exact Qibla bearing angle and distance to the Kaaba for your coordinates. You can use that precise degree reading alongside a map, landmarks, or a physical compass.',
    },
  },
];

export default function CompassPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Startseite', path: '/' },
    { name: 'Qibla-Kompass', path: '/compass' },
  ]);

  const faqSchema = buildFaqPageSchema(
    QIBLA_QUESTIONS.map((item) => ({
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
      <CompassPageClient />
      <div className="px-4 pb-12">
        <SeoKnowledgeBlock
          id="qibla-faq"
          heading={{
            de: 'Häufige Fragen zum Qibla-Kompass & der Gebetsrichtung',
            en: 'Frequently Asked Questions About the Qibla Compass & Prayer Direction',
          }}
          summary={{
            de: 'Der Online-Qibla-Kompass von Nejat Pro ermittelt über GPS und sphärische Großkreisberechnung die präzise Ausrichtung zur Kaaba in Mekka – sowohl unterwegs als auch zu Hause weltweit.',
            en: 'The Nejat Pro online Qibla Compass uses GPS and spherical great-circle calculation to determine the precise bearing and distance to the Kaaba in Mecca from anywhere in the world.',
          }}
          facts={QIBLA_FACTS}
          questions={QIBLA_QUESTIONS}
          citationNote={{
            de: 'Quelle & Referenz: Nejat Pro Qibla-Kompass (nejatpro.com/compass) – Großkreisberechnung zur Kaaba (21,4225° N, 39,8262° E).',
            en: 'Source & Reference: Nejat Pro Qibla Compass (nejatpro.com/compass) — great-circle bearing to the Kaaba (21.4225° N, 39.8262° E).',
          }}
          relatedLinks={[
            { href: '/prayer-times', label: { de: 'Gebetszeiten', en: 'Prayer Times' } },
            { href: '/azan', label: { de: 'Azan & Iqamah', en: 'Adhan & Iqamah' } },
            { href: '/zakat-calculator', label: { de: 'Zakat-Rechner', en: 'Zakat Calculator' } },
          ]}
        />
      </div>
    </>
  );
}

