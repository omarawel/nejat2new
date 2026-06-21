
"use client";

import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Users, Target, Heart, ShieldCheck, Sparkles, Globe } from "lucide-react";
import { useRouter } from 'next/navigation';
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

export default function AboutClientPage() {
    const { language } = useLanguage();
    const router = useRouter();
    
    const c = {
        de: {
            title: "Über Nejat Pro",
            subtitle: "Technologie im Dienste des Glaubens",
            back: "Zurück",
            welcome: "Unsere Geschichte",
            welcomeText: "Herzlich willkommen bei Nejat, einer Plattform, die darauf abzielt, Gläubigen weltweit auf ihrer spirituellen Reise zu begleiten. Unser Name „Nejat“, was auf Arabisch „Erlösung“ bedeutet, spiegelt unsere Mission wider: Menschen durch Wissen, Gemeinschaft und innovative Technologie näher an ihren Glauben heranzuführen. Wir verstehen uns nicht nur als App-Anbieter, sondern als Partner für ein bewusstes spirituelles Leben im 21. Jahrhundert.",
            vision: "Unsere Vision",
            visionText: "Wir möchten Nejat zu einer führenden Plattform für islamische Technologien machen, die Innovation und Glauben vereint. In einer Zeit, in der digitale Werkzeuge unseren Alltag bestimmen, möchten wir sicherstellen, dass auch unsere spirituellen Bedürfnisse einen modernen, würdigen Platz finden. Unser Ziel ist es, Barrieren abzubauen und authentisches islamisches Wissen für jeden zugänglich zu machen.",
            mission: "Was uns antreibt",
            missionText: "Bei Nejat streben wir danach, spirituelle Bildung zugänglich zu machen und eine globale muslimische Gemeinschaft zu stärken. Wir setzen auf authentische Quellen und nutzen gleichzeitig die Möglichkeiten der künstlichen Intelligenz, um individuelle Lernerlebnisse zu schaffen. Wir glauben, dass Technologie, wenn sie richtig eingesetzt wird, ein Segen für die Ummah sein kann.",
            team: "Das Team hinter Nejat",
            teamText: "Nejat Pro ist das Ergebnis leidenschaftlicher Arbeit eines kleinen, engagierten Teams, das Technologie und Glaube gleichermaßen liebt. Wir arbeiten kontinuierlich daran, neue Funktionen zu entwickeln, die dein Leben bereichern.",
            teamMembers: [
                { name: "Omar Awel", role: "Gründer und Software-Architekt", desc: "Visionär hinter der Plattform und Hauptentwickler der KI-Schnittstellen." },
                { name: "Rebie Girangi", role: "Strategischer Berater", desc: "Unterstützt bei der Ausrichtung und dem Community-Aufbau." },
                { name: "Sitra Amdehun", role: "Technischer Leiter", desc: "Verantwortlich für die Stabilität und Sicherheit der Systeme." }
            ],
            valuesTitle: "Unsere Kernwerte",
            values: [
                { icon: Heart, title: "Aufrichtigkeit (Ikhlas)", text: "Alles, was wir tun, geschieht mit der Absicht, der Ummah zu dienen." },
                { icon: ShieldCheck, title: "Qualität", text: "Wir legen Wert auf präzise Daten, ob bei Gebetszeiten oder Koran-Texten." },
                { icon: Sparkles, title: "Inspiration", text: "Unsere Tools sollen nicht nur informieren, sondern das Herz berühren." }
            ]
        },
        en: {
            title: "About Nejat Pro",
            subtitle: "Technology serving Faith",
            back: "Back",
            welcome: "Our Story",
            welcomeText: "Welcome to Nejat, a platform aimed at accompanying believers worldwide on their spiritual journey. Our name 'Nejat', which means 'Salvation' in Arabic, reflects our mission: to bring people closer to their faith through knowledge, community, and innovative technology. We see ourselves not just as an app provider, but as a partner for a conscious spiritual life in the 21st century.",
            vision: "Our Vision",
            visionText: "We want to make Nejat a leading platform for Islamic technologies that combines innovation and faith. In an era where digital tools dominate our daily lives, we want to ensure that our spirituall needs find a modern, worthy space. Our goal is to break down barriers and make authentic Islamic knowledge accessible to everyone.",
            mission: "What Drives Us",
            missionText: "At Nejat, we strive to make spiritual education accessible and to strengthen a global Muslim community. We rely on authentic sources while utilizing the possibilities of artificial intelligence to create individual learning experiences. We believe that technology, when used correctly, can be a blessing for the Ummah.",
            team: "The Team Behind Nejat",
            teamText: "The team at Nejat Pro consists of dedicated professionals working towards a better future. We are constantly working on developing new features that enrich your life.",
            teamMembers: [
                { name: "Omar Awel", role: "Founder and Software Architect", desc: "Visionary behind the platform and lead developer of AI interfaces." },
                { name: "Rebie Girangi", role: "Strategic Advisor", desc: "Supports alignment and community building." },
                { name: "Sitra Amdehun", role: "Technical Lead", desc: "Responsible for the stability and security of the systems." }
            ],
            valuesTitle: "Our Core Values",
            values: [
                { icon: Heart, title: "Sincerity (Ikhlas)", text: "Everything we do is done with the intention of serving the Ummah." },
                { icon: ShieldCheck, title: "Quality", text: "We value precise data, whether in prayer times or Quranic texts." },
                { icon: Sparkles, title: "Inspiration", text: "Our tools are meant not just to inform, but to touch the heart." }
            ]
        }
    }[language as 'de' | 'en'];


    return (
        <div className="container mx-auto px-4 py-12 max-w-5xl">
            <Button onClick={() => router.back()} variant="ghost" className="mb-8">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {c.back}
            </Button>

            <header className="text-center mb-20">
                <h1 className="text-5xl font-bold tracking-tight text-primary mb-4">{c.title}</h1>
                <p className="text-2xl text-muted-foreground font-light">{c.subtitle}</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 mb-20">
                <section className="space-y-6">
                    <h2 className="text-3xl font-bold flex items-center gap-3">
                        <Target className="text-primary" /> {c.welcome}
                    </h2>
                    <p className="text-lg leading-relaxed text-muted-foreground">{c.welcomeText}</p>
                    <p className="text-lg leading-relaxed text-muted-foreground">{c.visionText}</p>
                </section>
                <div className="bg-muted rounded-3xl aspect-square flex items-center justify-center p-12">
                     <div className="relative">
                        <div className="absolute -inset-4 bg-primary/20 blur-xl rounded-full animate-pulse"></div>
                        <Globe className="h-32 w-32 text-primary relative z-10" />
                     </div>
                </div>
            </div>

            <section className="mb-24">
                <h2 className="text-3xl font-bold text-center mb-12">{c.valuesTitle}</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {c.values.map((v, i) => (
                        <Card key={i} className="border-none bg-accent/50 shadow-none">
                            <CardContent className="p-8 text-center space-y-4">
                                <div className="mx-auto bg-background p-4 rounded-2xl w-fit shadow-sm">
                                    <v.icon className="h-8 w-8 text-primary" />
                                </div>
                                <h3 className="text-xl font-bold">{v.title}</h3>
                                <p className="text-muted-foreground">{v.text}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>

            <section className="mb-20">
                <h2 className="text-3xl font-bold mb-6 flex items-center gap-3"><Users className="text-primary" /> {c.team}</h2>
                <p className="text-lg text-muted-foreground mb-12">{c.teamText}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {c.teamMembers.map((member, i) => (
                        <div key={i} className="space-y-3">
                            <div className="h-20 w-20 bg-primary/10 rounded-2xl flex items-center justify-center">
                                <Users className="h-10 w-10 text-primary" />
                            </div>
                            <div>
                                <h4 className="text-xl font-bold">{member.name}</h4>
                                <p className="text-primary font-medium text-sm mb-2">{member.role}</p>
                                <p className="text-muted-foreground text-sm leading-relaxed">{member.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <footer className="text-center py-12 border-t mt-12">
                <p className="text-muted-foreground">
                    {language === 'de' ? "Hast du Fragen?" : "Have questions?"}
                    <Link href="/contact" className="text-primary font-bold ml-2 hover:underline">
                        {language === 'de' ? "Kontaktiere uns" : "Contact us"}
                    </Link>
                </p>
            </footer>
        </div>
    )
}
