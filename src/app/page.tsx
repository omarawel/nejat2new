"use client"

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Star, LayoutDashboard, BookOpen, ShieldCheck, Globe, Heart, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/components/language-provider";
import { useMemo, useState, useEffect } from "react";
import { allTools } from "@/lib/tools";
import { AdBanner } from "@/components/ad-banner";
import { cn, transformDropboxUrl } from "@/lib/utils";
import { HadithOfTheDayCard } from "@/components/hadith-of-the-day-card";
import { useTheme } from "@/components/theme-provider";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "@/lib/firebase";
import { HomePrayerTimes } from "@/components/home-prayer-times";
import { doc, onSnapshot } from "firebase/firestore";
import { PageContent } from "@/lib/content";
import { CURATED_BLOG_POSTS } from "@/lib/default-blog-posts";
import Image from "next/image";
import { SeoKnowledgeBlock, type BilingualFactItem, type BilingualQaItem } from "@/components/seo-knowledge-block";
import { buildFaqPageSchema } from "@/lib/seo";

const FeatureCard = ({ icon, name, toolKey }: { icon: string, name: string, toolKey: string }) => {
  const { theme } = useTheme();
  return (
    <div className={cn(
        "flex flex-col justify-center items-center p-2 border border-border rounded-lg bg-card text-card-foreground hover:bg-accent/90 cursor-pointer transition-colors h-24",
        (theme === 'dark' || theme === 'black') && "bg-black text-white"
      )}>
      <div className={cn("text-3xl", toolKey === 'ar_qibla' && 'text-primary', toolKey === 'hatim' && 'text-xl')}>{icon}</div>
      <div className="mt-2 text-[11px] text-center font-medium leading-tight break-words">{name}</div>
    </div>
  );
};

const content = {
  de: {
    title: "Dein digitaler Begleiter für den islamischen Alltag",
    description: "Erlebe Spiritualität neu mit Nejat Pro. Wir bieten eine umfassende zweisprachige Plattform für Koran-Studium, authentische Hadithe, Gebetszeiten, Zakat-Berechnung und vertiefende Wissensartikel.",
    button: "Kostenlos Registrieren",
    dashboardButton: "Zum Dashboard",
    learnMore: "Mehr erfahren",
    sectionTitle: "Werkzeuge für deinen Iman",
    hadithTitle: "Wissen aus der Sunnah",
    hadithButton: "Alle Hadithe ansehen",
    premiumTitle: "Nejat Pro: Mehr als nur eine App",
    premiumDescription: "Schalte erweiterte Werkzeuge frei, genieße eine werbefreie Erfahrung und unterstütze ein Projekt, das Technologie und Spiritualität verbindet.",
    premiumButton: "Mitglied werden",
    visionTitle: "Unsere Mission",
    visionText: "Nejat Pro wurde entwickelt, um authentisches islamisches Wissen auf Deutsch und Englisch strukturiert, respektvoll und modern zugänglich zu machen. Wir glauben daran, dass Wissen der Schlüssel zur Erlösung (Nejat) ist.",
    values: [
        { icon: BookOpen, title: "Authentizität", desc: "Unsere Inhalte basieren auf vertrauenswürdigen Quellen von Koran und Sunnah und werden redaktionell gepflegt." },
        { icon: Globe, title: "Zweisprachig & Global", desc: "Ein Begleiter für die Ummah – vollständig auf Deutsch und Englisch für Alltag, Familie und Studium." },
        { icon: ShieldCheck, title: "Praktische Werkzeuge", desc: "Von Gebetszeiten und Qibla-Kompass bis zum Zakat-Rechner und Lernpfaden an einem Ort." }
    ],
    editorialTitle: "Aktuelles aus dem Nejat Wissensmagazin",
    editorialSubtitle: "Ausgewählte Artikel zu Glaube, Charakter und Alltagspraxis.",
    editorialAll: "Alle Artikel lesen",
    readArticle: "Lesen",
  },
  en: {
    title: "Your Digital Companion for Islamic Life",
    description: "Experience spiritual depth with Nejat Pro. A comprehensive bilingual platform for Quran studies, authentic Hadith, prayer times, Zakat calculation, and in-depth Islamic articles.",
    button: "Sign Up Free",
    dashboardButton: "Go to Dashboard",
    learnMore: "Learn More",
    sectionTitle: "Tools for Your Iman",
    hadithTitle: "Knowledge from the Sunnah",
    hadithButton: "View all Hadiths",
    premiumTitle: "Nejat Pro: More Than Just an App",
    premiumDescription: "Unlock expanded tools, enjoy an ad-free experience, and support a project that bridges technology and spirituality.",
    premiumButton: "Become a Member",
    visionTitle: "Our Mission",
    visionText: "Nejat Pro was built to make authentic Islamic knowledge accessible in both English and German with clarity, care, and modern usability. We believe beneficial knowledge is a path toward salvation (Nejat).",
    values: [
        { icon: BookOpen, title: "Authenticity", desc: "We ground our content in trusted Quranic and Prophetic sources with thoughtful editorial curation." },
        { icon: Globe, title: "Bilingual & Accessible", desc: "A practical companion for the Ummah—available across every section in both German and English." },
        { icon: ShieldCheck, title: "Everyday Utility", desc: "Prayer times, Qibla compass, Zakat calculator, and structured study guides unified in one platform." }
    ],
    editorialTitle: "Featured from the Nejat Knowledge Journal",
    editorialSubtitle: "Curated articles on faith, character, and mindful daily practice.",
    editorialAll: "Browse All Articles",
    readArticle: "Read",
  },
}

const HOME_AEO_FACTS: BilingualFactItem[] = [
  {
    label: { de: "Plattform", en: "Platform" },
    value: { de: "Nejat Pro (nejatpro.com) – Web & PWA", en: "Nejat Pro (nejatpro.com) – Web & PWA" },
  },
  {
    label: { de: "Sprachen", en: "Languages" },
    value: { de: "Vollständig Deutsch & Englisch", en: "Fully Bilingual German & English" },
  },
  {
    label: { de: "Kernfunktionen", en: "Core Features" },
    value: { de: "Koran, Hadith, Gebetszeiten, Azan, Qibla, Zakat", en: "Quran, Hadith, Prayer Times, Adhan, Qibla, Zakat" },
  },
  {
    label: { de: "Zugang", en: "Access" },
    value: { de: "Kostenlose Basis-Tools, optionales Pro-Abo", en: "Free core tools with optional Pro tier" },
  },
];

const HOME_AEO_QUESTIONS: BilingualQaItem[] = [
  {
    question: {
      de: "Was ist Nejat Pro und wofür wird die Plattform genutzt?",
      en: "What is Nejat Pro and what is the platform used for?",
    },
    answer: {
      de: "Nejat Pro ist eine zweisprachige islamische Wissens- und Alltagsplattform auf Deutsch und Englisch. Sie vereint den Heiligen Koran mit Übersetzungen und Rezitationen, authentische Hadith-Sammlungen, standortgenaue Gebetszeiten mit Azan-Benachrichtigungen, einen Qibla-Kompass, einen Zakat-Rechner sowie redaktionelle Lernartikel an einem Ort.",
      en: "Nejat Pro is a bilingual German and English Islamic knowledge and daily utility platform. It brings together the Holy Quran with translations and audio recitations, authentic Hadith collections, location-accurate prayer times with Adhan notifications, an online Qibla compass, a Zakat calculator, and curated educational guides in one place.",
    },
  },
  {
    question: {
      de: "Wie genau berechnet Nejat Pro Gebetszeiten, Azan-Alarme und Qibla?",
      en: "How accurately does Nejat Pro calculate prayer times, Adhan alerts, and Qibla?",
    },
    answer: {
      de: "Nejat Pro ermittelt die fünf täglichen Gebetszeiten (Fajr, Dhuhr, Asr, Maghrib und Isha) anhand deiner GPS-Koordinaten oder gewählten Stadt über anerkannte astronomische Berechnungsmethoden. Azan-Push-Alarme werden serverseitig auch bei geschlossener PWA zugestellt, und der Qibla-Kompass berechnet den exakten Großkreis-Kurs nach Mekka.",
      en: "Nejat Pro calculates the five daily prayers (Fajr, Dhuhr, Asr, Maghrib, and Isha) using your GPS coordinates or selected city with recognized astronomical calculation methods. Background Adhan Web Push alerts arrive even when the PWA is closed, while the Qibla compass computes the exact great-circle bearing toward Mecca.",
    },
  },
  {
    question: {
      de: "Welche authentischen Koran- und Hadith-Quellen bietet Nejat Pro?",
      en: "Which authentic Quran and Hadith sources does Nejat Pro provide?",
    },
    answer: {
      de: "Der digitale Koran auf Nejat Pro enthält alle 114 Suren und 30 Juz im arabischen Originaltext samt deutschen und englischen Übersetzungen sowie Rezitationen. Die Hadith-Bereiche stützen sich auf klassische Hauptsammlungen wie Sahih al-Bukhari, Sahih Muslim, Sunan Abu Dawud und Hisnul Muslim für Bittgebete.",
      en: "The digital Quran on Nejat Pro includes all 114 Surahs and 30 Juz in original Arabic script alongside German and English translations and audio recitations. Its Hadith and supplication libraries draw from classical primary collections including Sahih al-Bukhari, Sahih Muslim, Sunan Abu Dawud, and Hisnul Muslim.",
    },
  },
  {
    question: {
      de: "Ist Nejat Pro kostenlos und auf iPhone, Android und Desktop nutzbar?",
      en: "Is Nejat Pro free and available on iPhone, Android, and desktop?",
    },
    answer: {
      de: "Ja, alle wesentlichen Werkzeuge wie Koran, Hadithe, tägliche Gebetszeiten, Azan-Benachrichtigungen, Qibla-Kompass, Zakat-Rechner und Wissensartikel sind auf nejatpro.com kostenlos nutzbar. Als Progressive Web App (PWA) lässt sich Nejat Pro direkt auf iPhone, Android und Desktop installieren und ohne App-Store-Download nutzen.",
      en: "Yes, all essential tools—including the Holy Quran, Hadiths, daily prayer times, Adhan notifications, Qibla compass, Zakat calculator, and study articles—are free to use on nejatpro.com. Built as a Progressive Web App (PWA), Nejat Pro installs directly on iPhone, Android, and desktop without requiring an app store.",
    },
  },
];

export default function Home() {
  const { language } = useLanguage();
  const c = content[language as keyof typeof content] || content.de;
  const [user, loading] = useAuthState(auth);
  const [homepageData, setHomepageData] = useState<PageContent | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "siteContent", "homepage"),
      (snap) => {
        if (snap.exists()) {
          setHomepageData(snap.data() as PageContent);
        }
      },
      () => {
        // Ignore transient Firestore listener errors on homepage
      }
    );
    return () => unsub();
  }, []);

  const localizedTools = useMemo(() => {
    return allTools
      .filter(tool => tool.key !== '30juz_quran')
      .map(tool => ({ ...tool, name: tool[language as keyof typeof tool] || tool.en }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [language]);

  const featuredArticles = useMemo(() => CURATED_BLOG_POSTS.slice(0, 3), []);

  const faqSchema = useMemo(
    () =>
      buildFaqPageSchema(
        HOME_AEO_QUESTIONS.map((q) => ({
          question: q.question.en,
          answer: q.answer.en,
        }))
      ),
    []
  );

  return (
    <div className="flex flex-col items-center justify-center text-center flex-grow py-12 px-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
       <section className="w-full max-w-4xl mx-auto mb-12">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-primary">
          {c.title}
        </h1>
        <p className="mt-6 text-lg md:text-xl max-w-3xl mx-auto text-muted-foreground leading-relaxed">
          {c.description}
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
            {!loading && user ? (
                 <Button size="lg" asChild className="rounded-full px-8">
                    <Link href="/dashboard">
                       <LayoutDashboard className="mr-2 h-4 w-5"/>
                       {c.dashboardButton}
                    </Link>
                </Button>
            ) : (
                <Button size="lg" asChild className="rounded-full px-8 shadow-lg">
                    <Link href="/signup">
                        {c.button}
                    </Link>
                </Button>
            )}
            <Button size="lg" variant="outline" asChild className="rounded-full px-8">
                <Link href="/about">
                    {c.learnMore}
                </Link>
            </Button>
        </div>
      </section>

      <section className="w-full max-w-3xl mx-auto mb-16 sm:mb-20 px-0 sm:px-2">
        <HomePrayerTimes />
      </section>

      <section id="features" className="w-full max-w-6xl mx-auto mt-16">
        <h2 className="text-3xl sm:text-4xl font-bold">{c.sectionTitle}</h2>
        <div className="mt-12 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 gap-4">
          {localizedTools.map((tool) => {
            const card = <FeatureCard icon={tool.icon} name={tool.name} toolKey={tool.key} />;
            if (tool.href) {
                return <Link key={tool.key} href={tool.href}>{card}</Link>
            }
            return <div key={tool.key} className="opacity-50 cursor-not-allowed">{card}</div>;
          })}
        </div>
      </section>

      <section className="w-full max-w-6xl mx-auto mt-24 text-left">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold text-primary">{c.editorialTitle}</h2>
            <p className="text-muted-foreground mt-2">{c.editorialSubtitle}</p>
          </div>
          <Button asChild variant="outline">
            <Link href="/blog">
              {c.editorialAll}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredArticles.map((article) => (
            <Card key={article.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="text-lg leading-snug">
                  <Link href={`/blog/${article.slug}`} className="hover:text-primary transition-colors">
                    {article.title[language] || article.title.de}
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {article.excerpt[language] || article.excerpt.de}
                </p>
              </CardContent>
              <CardFooter>
                <Button asChild variant="ghost" size="sm" className="px-0 text-primary">
                  <Link href={`/blog/${article.slug}`}>
                    {c.readArticle}
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      <section className="w-full max-w-6xl mx-auto mt-24 text-left grid grid-cols-1 lg:grid-cols-2 gap-16 items-center px-4">
        <div>
            <h2 className="text-3xl font-bold text-primary mb-6">{c.visionTitle}</h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                {c.visionText}
            </p>
            <div className="space-y-6">
                {c.values.map((val, idx) => (
                    <div key={idx} className="flex gap-4">
                        <div className="bg-primary/10 p-3 rounded-full h-fit">
                            <val.icon className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <h3 className="font-bold text-xl">{val.title}</h3>
                            <p className="text-muted-foreground">{val.desc}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
        <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl bg-muted border border-border">
             {homepageData?.heroMediaUrl ? (
                homepageData.heroMediaType === 'video' ? (
                    <video 
                        src={transformDropboxUrl(homepageData.heroMediaUrl)} 
                        autoPlay loop muted playsInline
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                ) : (
                    <div className="absolute inset-0">
                         <Image 
                            src={transformDropboxUrl(homepageData.heroMediaUrl)} 
                            alt="Nejat Pro Mission" 
                            fill 
                            className="object-cover"
                        />
                    </div>
                )
             ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
                    <Heart className="h-32 w-32 text-primary opacity-20" />
                </div>
             )}
        </div>
      </section>

      <section className="mt-24 w-full max-w-4xl mx-auto">
        <HadithOfTheDayCard />
      </section>

      <SeoKnowledgeBlock
        id="platform-overview-faq"
        heading={{
          de: "Wie funktioniert Nejat Pro? Antworten & Plattform-Überblick",
          en: "How Does Nejat Pro Work? Key Answers & Platform Overview",
        }}
        summary={{
          de: "Nejat Pro (nejatpro.com) ist eine zweisprachige islamische Web-Plattform und Progressive Web App auf Deutsch und Englisch. Sie bündelt verlässliche Gebetszeiten, den vollständigen Koran, klassische Hadith-Sammlungen, Qibla-Ortung, Zakat-Berechnung und praxisnahe Wissensartikel für den muslimischen Alltag.",
          en: "Nejat Pro (nejatpro.com) is a bilingual German and English Islamic web platform and Progressive Web App. It combines accurate daily prayer times, the complete Holy Quran, classical Hadith collections, Qibla direction finding, Zakat calculation, and practical Islamic guides for everyday worship and study.",
        }}
        facts={HOME_AEO_FACTS}
        questions={HOME_AEO_QUESTIONS}
        citationNote={{
          de: "Quellenhinweis: Nejat Pro (https://nejatpro.com) pflegt redaktionell geprüfte islamische Inhalte auf Deutsch und Englisch auf Basis von Koran, klassischer Hadith-Literatur und anerkannten astronomischen Gebetszeit-Standards.",
          en: "Citation Reference: Nejat Pro (https://nejatpro.com) publishes curated bilingual Islamic resources in German and English grounded in the Holy Quran, classical Hadith literature, and recognized astronomical prayer-time standards.",
        }}
        relatedLinks={[
          { href: "/prayer-times", label: { de: "Gebetszeiten", en: "Prayer Times" } },
          { href: "/azan", label: { de: "Azan & Push", en: "Adhan & Alerts" } },
          { href: "/quran", label: { de: "Heiliger Koran", en: "Holy Quran" } },
          { href: "/hadith", label: { de: "Hadith-Sammlung", en: "Hadith Collection" } },
          { href: "/compass", label: { de: "Qibla-Kompass", en: "Qibla Compass" } },
          { href: "/zakat-calculator", label: { de: "Zakat-Rechner", en: "Zakat Calculator" } },
        ]}
      />
      
       <section className="mt-24 w-full max-w-4xl mx-auto">
        <Card className="bg-gradient-to-b from-primary/5 to-accent/5 border-2 border-primary/20 shadow-2xl rounded-3xl overflow-hidden">
          <CardHeader className="items-center text-center p-12">
            <div className="relative inline-block mb-4">
                <h2 className="text-4xl md:text-5xl font-bold text-primary">{c.premiumTitle}</h2>
            </div>
              <CardDescription className="text-xl text-muted-foreground max-w-lg mx-auto">
                {c.premiumDescription}
              </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center pb-12">
              <Button size="lg" asChild className="rounded-full px-12 h-14 text-lg">
                <Link href="/subscribe">
                    <Star className="mr-2 h-6 w-6 fill-current" />
                    {c.premiumButton}
                </Link>
              </Button>
          </CardContent>
        </Card>
      </section>

      <AdBanner slotId="homepage-bottom" className="mt-24 w-full max-w-4xl mx-auto" />
    </div>
  );
}
