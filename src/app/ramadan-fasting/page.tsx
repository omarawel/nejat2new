
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Moon, Star, Sun, Heart, HandHeart } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const content = {
    de: {
        pageTitle: "Ramadan & Fasten",
        pageDescription: "Ein umfassender Leitfaden zum gesegneten Monat Ramadan und den Regeln des Fastens.",
        backToFeatures: "Zurück zu den Funktionen",
        sections: [
            {
                icon: Moon,
                title: "Die Bedeutung des Ramadan",
                content: "Ramadan ist der neunte Monat des islamischen Kalenders und eine Zeit intensiver Anbetung, der Selbstreflexion und der Gemeinschaft. In diesem Monat wurde der Koran herabgesandt. Das Fasten (Sawm) im Ramadan ist die vierte Säule des Islam und für alle gesunden, erwachsenen Muslime verpflichtend."
            },
            {
                icon: Star,
                title: "Die Regeln des Fastens",
                points: [
                    "**Absicht (Niyyah):** Man muss die Absicht fassen, für Allah zu fasten, idealerweise vor Beginn der Morgendämmerung (Fajr) für jeden Tag.",
                    "**Enthaltung:** Von der Morgendämmerung (Fajr) bis zum Sonnenuntergang (Maghrib) enthält man sich von Essen, Trinken, Rauchen und ehelichem Verkehr.",
                    "**Ausnahmen:** Kranke, Reisende, Schwangere, Stillende, Menstruierende und Kinder vor der Pubertät sind vom Fasten ausgenommen. Verpasste Tage müssen jedoch in der Regel nachgeholt werden."
                ]
            },
            {
                icon: Heart,
                title: "Spirituelle Vorteile",
                content: "Das Fasten ist mehr als nur der Verzicht auf Nahrung. Es ist eine Schule für Geduld (Sabr), Dankbarkeit (Shukr) und Gottesfurcht (Taqwa). Es stärkt die Empathie für die Armen, reinigt die Seele von Sünden und bringt den Diener näher zu seinem Schöpfer."
            },
            {
                icon: HandHeart,
                title: "Empfohlene Taten im Ramadan",
                points: [
                    "**Vermehrte Gebete:** Besonders das freiwillige Nachtgebet (Taraweeh) in der Gemeinschaft.",
                    "**Koranrezitation:** Versuche, den gesamten Koran mindestens einmal zu lesen.",
                    "**Dhikr & Dua:** Vermehre das Gedenken an Allah und die Bittgebete.",
                    "**Sadaqa (Spende):** Sei großzügig zu den Bedürftigen. Der Prophet (ﷺ) war im Ramadan am großzügigsten.",
                    "**Guter Charakter:** Hüte deine Zunge vor Lästern und Streit und sei freundlich zu deinen Mitmenschen.",
                    "**I'tikaf:** Der Rückzug in die Moschee für die Anbetung, besonders in den letzten zehn Nächten."
                ]
            },
            {
                icon: Sun,
                title: "Freiwilliges Fasten",
                content: "Außerhalb des Ramadan gibt es viele Tage, an denen das freiwillige Fasten (Nafl) sehr empfohlen und reichlich belohnt wird:",
                points: [
                    "**Montage und Donnerstage:** Der Prophet (ﷺ) pflegte an diesen Tagen zu fasten und sagte, dass an ihnen die Taten Allah präsentiert werden.",
                    "**Die drei 'weißen Tage' (Ayyam al-Beed):** Der 13., 14. und 15. jedes islamischen Monats.",
                    "**Der Tag von Arafat (9. Dhul-Hijjah):** Das Fasten an diesem Tag sühnt die Sünden des vergangenen und des kommenden Jahres.",
                    "**Der Tag von Ashura (10. Muharram):** Sühnt die Sünden des vergangenen Jahres. Es wird empfohlen, auch den Tag davor oder danach zu fasten.",
                    "**Sechs Tage im Shawwal:** Wer den Ramadan fastet und ihm sechs Tage im Shawwal folgen lässt, für den ist es, als hätte er das ganze Jahr gefastet."
                ]
            }
        ]
    },
    en: {
        pageTitle: "Ramadan & Fasting",
        pageDescription: "A comprehensive guide to the blessed month of Ramadan and the rules of fasting.",
        backToFeatures: "Back to Features",
        sections: [
            {
                icon: Moon,
                title: "The Significance of Ramadan",
                content: "Ramadan is the ninth month of the Islamic calendar and a time of intense worship, self-reflection, and community. The Quran was sent down in this month. Fasting (Sawm) in Ramadan is the fourth pillar of Islam and is obligatory for all healthy, adult Muslims."
            },
            {
                icon: Star,
                title: "The Rules of Fasting",
                points: [
                    "**Intention (Niyyah):** One must have the intention to fast for Allah, ideally before the dawn (Fajr) of each day.",
                    "**Abstinence:** From dawn (Fajr) to sunset (Maghrib), one refrains from eating, drinking, smoking, and marital relations.",
                    "**Exemptions:** The sick, travelers, pregnant, breastfeeding, menstruating women, and children before puberty are exempt from fasting. However, missed days generally need to be made up later."
                ]
            },
            {
                icon: Heart,
                title: "Spiritual Benefits",
                content: "Fasting is more than just abstaining from food. It is a school for patience (Sabr), gratitude (Shukr), and God-consciousness (Taqwa). It strengthens empathy for the poor, purifies the soul from sins, and brings the servant closer to their Creator."
            },
            {
                icon: HandHeart,
                title: "Recommended Deeds in Ramadan",
                points: [
                    "**Increased Prayers:** Especially the voluntary night prayer (Taraweeh) in congregation.",
                    "**Quran Recitation:** Try to read the entire Quran at least once.",
                    "**Dhikr & Dua:** Increase the remembrance of Allah and supplications.",
                    "**Sadaqa (Charity):** Be generous to the needy. The Prophet (ﷺ) was most generous in Ramadan.",
                    "**Good Character:** Guard your tongue from gossip and arguments and be kind to your fellow human beings.",
                    "**I'tikaf:** Seclusion in the mosque for worship, especially in the last ten nights."
                ]
            },
            {
                icon: Sun,
                title: "Voluntary Fasting",
                content: "Outside of Ramadan, there are many days when voluntary fasting (Nafl) is highly recommended and greatly rewarded:",
                points: [
                    "**Mondays and Thursdays:** The Prophet (ﷺ) used to fast on these days and said that on them, the deeds are presented to Allah.",
                    "**The three 'White Days' (Ayyam al-Beed):** The 13th, 14th, and 15th of each Islamic month.",
                    "**The Day of Arafat (9th Dhul-Hijjah):** Fasting on this day expiates the sins of the past and coming year.",
                    "**The Day of Ashura (10th Muharram):** Expiates the sins of the past year. It is recommended to also fast the day before or after it.",
                    "**Six Days in Shawwal:** Whoever fasts Ramadan and follows it with six days of Shawwal, it will be as if they have fasted the entire year."
                ]
            }
        ]
    }
}

export default function RamadanFastingPage() {
    const { language } = useLanguage();
    const c = content[language] || content.de;

    return (
        <div className="container mx-auto px-4 py-8">
            <Button asChild variant="ghost" className="mb-8">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {c.backToFeatures}
                </Link>
            </Button>
            <header className="text-center mb-12">
                <h1 className="text-4xl font-bold tracking-tight text-primary">{c.pageTitle}</h1>
                <p className="text-muted-foreground mt-2 text-lg max-w-3xl mx-auto">{c.pageDescription}</p>
            </header>
            
            <div className="max-w-3xl mx-auto">
                <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
                    {c.sections.map((section, index) => (
                        <AccordionItem key={index} value={`item-${index}`}>
                            <AccordionTrigger className="text-xl text-left hover:no-underline">
                                <div className="flex items-center gap-3">
                                    <section.icon className="h-6 w-6 text-primary" />
                                    <span>{section.title}</span>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="text-base text-foreground/80 px-4 space-y-4">
                                <p>{section.content}</p>
                                {section.points && (
                                    <ul className="list-disc list-inside space-y-2">
                                        {section.points.map((point, pIndex) => (
                                            <li key={pIndex} dangerouslySetInnerHTML={{ __html: point }}></li>
                                        ))}
                                    </ul>
                                )}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </div>
        </div>
    );
}
