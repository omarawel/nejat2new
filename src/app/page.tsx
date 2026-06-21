
"use client"

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Grid, Star, UserPlus, Users, MessageSquareQuote, LayoutDashboard, Loader2, BookOpen, Heart, ShieldCheck, Globe } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/components/language-provider";
import { useMemo, useState, useEffect } from "react";
import { allTools } from "@/lib/tools";
import { AdBanner } from "@/components/ad-banner";
import { cn, transformDropboxUrl } from "@/lib/utils";
import { HadithOfTheDayCard } from "@/components/hadith-of-the-day-card";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/components/theme-provider";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "@/lib/firebase";
import { HomePrayerTimes } from "@/components/home-prayer-times";
import { doc, onSnapshot } from "firebase/firestore";
import { PageContent } from "@/lib/content";
import Image from "next/image";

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
    description: "Erfahre spirituelle Tiefe mit Nejat Pro. Wir bieten dir eine umfassende Plattform für Koran-Studium, authentische Hadithe und innovative KI-Werkzeuge, die dich in deinem Glauben unterstützen. Entdecke neue Wege, wie Technologie deine tägliche Praxis bereichern kann.",
    button: "Kostenlos Registrieren",
    dashboardButton: "Zum Dashboard",
    sectionTitle: "Werkzeuge für deinen Iman",
    sectionDescription: "Entdecke nützliche Funktionen, die deinen Alltag als Muslim erleichtern. Von präzisen Gebetszeiten bis hin zu interaktiven Lernwerkzeugen.",
    hadithTitle: "Wissen aus der Sunnah",
    hadithButton: "Alle Hadithe ansehen",
    premiumTitle: "Nejat Pro: Mehr als nur eine App",
    premiumDescription: "Schalte exklusive Funktionen frei, genieße eine werbefreie Erfahrung und unterstütze ein Projekt, das Technologie und Spiritualität verbindet. Werde Teil unserer wachsenden Gemeinschaft.",
    premiumButton: "Mitglied werden",
    visionTitle: "Unsere Mission",
    visionText: "Nejat Pro wurde entwickelt, um die Schönheit des Islam durch modernste Technologie zugänglich zu machen. Wir glauben daran, dass Wissen der Schlüssel zur Erlösung (Nejat) ist. Deshalb kombinieren wir traditionelle Quellen mit künstlicher Intelligenz, um Antworten auf die Fragen unserer Zeit zu geben. Unsere Plattform soll als Brücke dienen – zwischen zeitlosen Weisheiten und den Anforderungen der modernen Welt.",
    values: [
        { icon: BookOpen, title: "Authentizität", desc: "Wir basieren unsere Inhalte auf den vertrauenswürdigsten Quellen von Koran und Sunnah, verifiziert von Experten." },
        { icon: Globe, title: "Globalität", desc: "Ein Begleiter für die gesamte Ummah, egal wo du dich auf der Welt befindest, mit Unterstützung für mehrere Sprachen." },
        { icon: ShieldCheck, title: "Innovation", desc: "KI-gestützte Tools wie der Dua-Generator oder der Halal-Checker setzen neue Maßstäbe für islamische Anwendungen." }
    ]
  },
  en: {
    title: "Your Digital Companion for Islamic Life",
    description: "Experience spiritual depth with Nejat Pro. We provide a comprehensive platform for Quran studies, authentic Hadith, and innovative AI tools to support your faith. Discover new ways technology can enhance your daily practice.",
    button: "Sign Up Free",
    dashboardButton: "Go to Dashboard",
    sectionTitle: "Tools for Your Iman",
    sectionDescription: "Discover useful features that make your daily life as a Muslim easier. From precise prayer times to interactive learning tools.",
    hadithTitle: "Knowledge from the Sunnah",
    hadithButton: "View all Hadiths",
    premiumTitle: "Nejat Pro: More Than Just an App",
    premiumDescription: "Unlock exclusive features, enjoy an ad-free experience, and support a project that bridges technology and spirituality. Join our growing community.",
    premiumButton: "Become a Member",
    visionTitle: "Our Mission",
    visionText: "Nejat Pro was developed to make the beauty of Islam accessible through state-of-the-art technology. We believe that knowledge is the key to salvation (Nejat). That's why we combine traditional sources with artificial intelligence to provide answers to the questions of our time. Our platform serves as a bridge between timeless wisdom and the demands of the modern world.",
    values: [
        { icon: BookOpen, title: "Authenticity", desc: "We base our content on the most trusted sources of Quran and Sunnah, verified by experts." },
        { icon: Globe, title: "Global Reach", desc: "A companion for the entire Ummah, no matter where you are in the world, with support for multiple languages." },
        { icon: ShieldCheck, title: "Innovation", desc: "AI-powered tools like the Dua generator or Halal checker set new standards for Islamic apps." }
    ]
  },
}

export default function Home() {
  const { language } = useLanguage();
  const c = content[language as keyof typeof content] || content.de;
  const [user, loading] = useAuthState(auth);
  const [homepageData, setHomepageData] = useState<PageContent | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "siteContent", "homepage"), (snap) => {
        if (snap.exists()) {
            setHomepageData(snap.data() as PageContent);
        }
    });
    return () => unsub();
  }, []);

  const localizedTools = useMemo(() => {
    return allTools
      .filter(tool => tool.key !== '30juz_quran')
      .map(tool => ({ ...tool, name: tool[language as keyof typeof tool] || tool.en }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [language]);

  return (
    <div className="flex flex-col items-center justify-center text-center flex-grow py-12 px-4">
       <section className="w-full max-w-4xl mx-auto mb-12">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-primary">
          {c.title}
        </h1>
        <p className="mt-6 text-lg md:text-xl max-w-3xl mx-auto text-muted-foreground leading-relaxed">
          {c.description}
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
            {loading ? (
                <Button size="lg" disabled>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                </Button>
            ) : user ? (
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
                    {language === 'de' ? "Mehr erfahren" : "Learn More"}
                </Link>
            </Button>
        </div>
      </section>

      <section className="w-full max-w-3xl mx-auto mb-20 px-2">
        <HomePrayerTimes />
      </section>

      <section className="mt-8 w-full max-w-4xl mx-auto">
        <AdBanner slotId="homepage-top-banner" />
      </section>
      
      <section id="features" className="w-full max-w-6xl mx-auto mt-20">
        <h2 className="text-3xl sm:text-4xl font-bold">{c.sectionTitle}</h2>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">{c.sectionDescription}</p>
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
                            alt="Mission" 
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
      
       <section className="mt-24 w-full max-w-4xl mx-auto">
        <Card className="bg-gradient-to-b from-primary/5 to-accent/5 border-2 border-primary/20 shadow-2xl rounded-3xl overflow-hidden">
          <CardHeader className="items-center text-center p-12">
            <div className="relative inline-block mb-4">
                <h2 className="text-4xl md:text-5xl font-bold text-primary">{c.premiumTitle}</h2>
            </div>
              <CardDescription className="text-xl text-muted-foreground max-lg mx-auto">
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

      <section className="mt-24 w-full max-w-4xl mx-auto">
        <AdBanner slotId="homepage-bottom" />
      </section>
    </div>
  );
}
