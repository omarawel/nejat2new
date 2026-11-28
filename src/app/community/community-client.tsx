"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, BookOpen, Mic, Newspaper, Users, HeartHandshake, MessageSquare } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';

const content = {
  de: {
    joinCommunity: "Gemeinschaft & Wissen bei Nejat Pro",
    connect: "Lerne gemeinsam mit der Ummah, beteilige dich an Hatim-Runden und entdecke wöchentliche Ansprachen sowie fundierte Artikel.",
    backToFeatures: "Zurück zu den Funktionen",
    cards: [
      {
        icon: BookOpen,
        title: "Gemeinsamer Koran-Hatim",
        description: "Nimm an kollektiven Koran-Leserunden teil, übernimm einzelne Juz und verfolge den gemeinsamen Fortschritt.",
        href: "/hatim",
        cta: "Zum Hatim-Bereich",
      },
      {
        icon: Mic,
        title: "Khutbah der Woche",
        description: "Lies jede Woche eine kompakte Zusammenfassung mit den wichtigsten Impulsen und Lehren für den Alltag.",
        href: "/khutbah-of-the-week",
        cta: "Khutbah lesen",
      },
      {
        icon: Newspaper,
        title: "Nejat Wissensmagazin",
        description: "Vertiefende Artikel zu Sabr, Ikhlas, Koran-Tadabbur, Zakat und prophetischem Charakter auf Deutsch und Englisch.",
        href: "/blog",
        cta: "Artikel entdecken",
      },
      {
        icon: HeartHandshake,
        title: "Ambassador-Programm",
        description: "Hilf mit, authentisches digitales Wissen in deiner Gemeinde, Universität oder Moschee bekannt zu machen.",
        href: "/ambassador",
        cta: "Mehr erfahren",
      },
      {
        icon: Users,
        title: "Konvertiten- & Einsteiger-Ecke",
        description: "Klar strukturierte Grundlagen für Neueinsteiger in den Islam sowie einfühlsame Orientierung für den Alltag.",
        href: "/reverts-corner",
        cta: "Einsteiger-Guide öffnen",
      },
      {
        icon: MessageSquare,
        title: "Direktes Feedback & Austausch",
        description: "Du möchtest ein Thema vorschlagen oder hast Fragen an unser Redaktions- und Entwicklerteam?",
        href: "/contact",
        cta: "Nachricht senden",
      },
    ],
  },
  en: {
    joinCommunity: "Nejat Pro Community & Knowledge Hub",
    connect: "Learn together with the global Ummah, join collective Quran Hatim readings, and explore weekly sermons and in-depth articles.",
    backToFeatures: "Back to Features",
    cards: [
      {
        icon: BookOpen,
        title: "Collective Quran Hatim",
        description: "Join shared Quran completion circles, select a Juz to recite, and track collective progress together.",
        href: "/hatim",
        cta: "Open Hatim Circle",
      },
      {
        icon: Mic,
        title: "Khutbah of the Week",
        description: "Read weekly sermon summaries highlighting practical takeaways and spiritual reflections for daily life.",
        href: "/khutbah-of-the-week",
        cta: "Read Khutbah",
      },
      {
        icon: Newspaper,
        title: "Nejat Knowledge Journal",
        description: "Explore thoughtful bilingual essays on Sabr, Ikhlas, Quran reflection (Tadabbur), Zakat, and Prophetic character.",
        href: "/blog",
        cta: "Browse Articles",
      },
      {
        icon: HeartHandshake,
        title: "Ambassador Program",
        description: "Help share authentic, accessible Islamic digital tools within your local mosque, campus, or community.",
        href: "/ambassador",
        cta: "Learn More",
      },
      {
        icon: Users,
        title: "Revert's Corner",
        description: "Clear, welcoming foundational guidance for newcomers to Islam and practical steps for everyday practice.",
        href: "/reverts-corner",
        cta: "Open Guide",
      },
      {
        icon: MessageSquare,
        title: "Direct Feedback & Contact",
        description: "Have a topic suggestion, community event idea, or question for our editorial and product team?",
        href: "/contact",
        cta: "Send Message",
      },
    ],
  },
};

export default function CommunityClientPage() {
  const { language } = useLanguage();
  const c = content[language] || content.de;

  return (
    <div className="flex-grow flex flex-col p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-6xl mx-auto">
        <Button asChild variant="ghost" className="mb-6">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {c.backToFeatures}
          </Link>
        </Button>

        <header className="text-center px-4 py-8 mb-8">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-primary">
            {c.joinCommunity}
          </h1>
          <p className="mt-4 text-lg md:text-xl max-w-3xl mx-auto text-muted-foreground">
            {c.connect}
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {c.cards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <Card key={idx} className="flex flex-col">
                <CardHeader>
                  <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{card.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                  <CardDescription className="text-sm leading-relaxed">
                    {card.description}
                  </CardDescription>
                </CardContent>
                <CardFooter>
                  <Button asChild variant="outline" className="w-full">
                    <Link href={card.href}>{card.cta}</Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}