"use client"

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Compass, Clock } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/components/language-provider';

const content = {
  de: {
    back: 'Zurück zu den Funktionen',
    title: 'Qibla-Richtung & Gebetsorientierung',
    subtitle: 'Was die Qibla bedeutet, wie die genaue Gebetsrichtung zur Kaaba in Mekka berechnet wird und wie du unseren digitalen Qibla-Kompass nutzt.',
    openCompass: 'Qibla-Kompass öffnen',
    openPrayerTimes: 'Gebetszeiten ansehen',
    sections: [
      {
        title: 'Was ist die Qibla?',
        text: 'Die Qibla bezeichnet die festgelegte Gebetsrichtung aller Muslime weltweit – ausgerichtet auf die Kaaba im Herzen der Heiligen Moschee (Al-Masjid al-Haram) in Mekka. Im Koran (Sure Al-Baqara, 2:144) wird diese gemeinsame Ausrichtung als Zeichen der Einheit der gesamten Ummah bestätigt.',
      },
      {
        title: 'Wie wird der genaue Winkel berechnet?',
        text: 'Da die Erde kugelförmig ist, entspricht die kürzeste Verbindung zur Kaaba (21,4225° N, 39,8262° O) dem sogenannten Großkreisbogen (Orthodrome). Je nach deinem Standort in Deutschland, Österreich, der Schweiz oder weltweit ergibt sich ein präziser Kompasswinkel – von Deutschland aus beispielsweise typischerweise zwischen 125° und 138° (Südosten).',
      },
    ],
  },
  en: {
    back: 'Back to Features',
    title: 'Qibla Direction & Prayer Orientation',
    subtitle: 'Understanding the meaning of Qibla, how the exact bearing toward the Kaaba in Makkah is calculated, and how to use our live compass.',
    openCompass: 'Open Qibla Compass',
    openPrayerTimes: 'View Prayer Times',
    sections: [
      {
        title: 'What is the Qibla?',
        text: 'The Qibla is the sacred direction faced by Muslims worldwide during daily prayers, oriented toward the Kaaba inside Al-Masjid al-Haram in Makkah. Highlighted in Surah Al-Baqarah (2:144), this shared focal point symbolizes spiritual unity across continents.',
      },
      {
        title: 'How is the Bearing Calculated?',
        text: 'Because the Earth is spherical, the shortest and most accurate path to the Kaaba (21.4225° N, 39.8262° E) follows a great-circle arc. Our digital Qibla Compass uses your browser coordinates and spherical trigonometry to determine the exact clockwise angle from true North.',
      },
    ],
  },
};

export default function QiblaPage() {
  const { language } = useLanguage();
  const c = content[language] || content.de;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Button asChild variant="ghost" className="mb-8">
        <Link href="/">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {c.back}
        </Link>
      </Button>

      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-muted-foreground mt-3 text-lg max-w-2xl mx-auto">{c.subtitle}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button asChild size="lg">
            <Link href="/compass">
              <Compass className="mr-2 h-5 w-5" />
              {c.openCompass}
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/prayer-times">
              <Clock className="mr-2 h-5 w-5" />
              {c.openPrayerTimes}
            </Link>
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {c.sections.map((section, idx) => (
          <Card key={idx}>
            <CardHeader>
              <CardTitle>{section.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base leading-relaxed text-foreground/80">
                {section.text}
              </CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
