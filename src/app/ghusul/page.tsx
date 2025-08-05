"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useLanguage } from '@/components/language-provider';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Droplets, Star } from 'lucide-react';

const content = {
    de: {
        title: "Ganzkörperwaschung (Ghusl)",
        description: "Eine Anleitung zur vollständigen rituellen Reinigung im Islam.",
        backToFeatures: "Zurück zu den Funktionen",
        obligatoryTitle: "Wann ist Ghusl eine Pflicht (Fard)?",
        obligatoryItems: [
            "Nach dem Geschlechtsverkehr.",
            "Nach einem Samenerguss (im Schlaf oder im Wachzustand).",
            "Nach dem Ende der Menstruation (Hayd).",
            "Nach dem Ende der Wochenbettblutung (Nifas).",
            "Wenn eine Person zum Islam konvertiert.",
            "Nach dem Tod eines Muslims (vor der Beerdigung)."
        ],
        sunnahTitle: "Wann ist Ghusl empfohlen (Sunnah)?",
        sunnahItems: [
            "Vor dem Freitagsgebet (Salat al-Jumu'ah).",
            "Vor den beiden Eid-Gebeten.",
            "Nach dem Waschen eines Verstorbenen.",
            "Vor dem Eintreten in den Ihram-Zustand für Hajj oder Umrah."
        ],
        pillarsTitle: "Die Säulen (Fard) des Ghusl",
        pillarsDescription: "Dies sind die absoluten Mindestanforderungen, damit der Ghusl gültig ist:",
        pillars: [
            "Die Absicht (Niyyah) im Herzen fassen, sich rituell zu reinigen.",
            "Den gesamten Körper einmal vollständig mit Wasser waschen, sodass keine Stelle trocken bleibt.",
            "Den Mund und die Nase ausspülen."
        ],
        sunnahMethodTitle: "Die vollständige Methode (Sunnah)",
        sunnahMethodDescription: "Dies ist die empfohlene, vollständige Methode, wie sie der Prophet Muhammad (ﷺ) praktiziert hat:",
        steps: [
            "Fasse die Absicht im Herzen.",
            "Sage 'Bismillah'.",
            "Wasche deine Hände dreimal.",
            "Wasche deine intimen Bereiche.",
            "Verrichte eine vollständige Gebetswaschung (Wudu).",
            "Gieße dreimal Wasser über deinen Kopf und massiere die Kopfhaut, um sicherzustellen, dass die Haarwurzeln nass werden.",
            "Gieße Wasser über die rechte Seite deines Körpers, dann über die linke Seite.",
            "Stelle sicher, dass der gesamte Körper, einschließlich Achselhöhlen, Bauchnabel und Zehenzwischenräume, gewaschen wird."
        ]
    },
    en: {
        title: "Ritual Bath (Ghusl)",
        description: "A guide to the complete ritual purification in Islam.",
        backToFeatures: "Back to Features",
        obligatoryTitle: "When is Ghusl Obligatory (Fard)?",
        obligatoryItems: [
            "After sexual intercourse.",
            "After ejaculation (in sleep or while awake).",
            "After the end of menstruation (Hayd).",
            "After the end of postpartum bleeding (Nifas).",
            "When a person converts to Islam.",
            "After the death of a Muslim (before burial)."
        ],
        sunnahTitle: "When is Ghusl Recommended (Sunnah)?",
        sunnahItems: [
            "Before the Friday prayer (Salat al-Jumu'ah).",
            "Before the two Eid prayers.",
            "After washing a deceased person.",
            "Before entering the state of Ihram for Hajj or Umrah."
        ],
        pillarsTitle: "The Pillars (Fard) of Ghusl",
        pillarsDescription: "These are the absolute minimum requirements for the Ghusl to be valid:",
        pillars: [
            "Making the intention (Niyyah) in the heart to perform ritual purification.",
            "Washing the entire body with water once, ensuring no spot remains dry.",
            "Rinsing the mouth and nose."
        ],
        sunnahMethodTitle: "The Complete Method (Sunnah)",
        sunnahMethodDescription: "This is the recommended, complete method as practiced by the Prophet Muhammad (ﷺ):",
        steps: [
            "Make the intention in your heart.",
            "Say 'Bismillah'.",
            "Wash your hands three times.",
            "Wash your private parts.",
            "Perform a complete ablution (Wudu).",
            "Pour water over your head three times, rubbing the scalp to ensure the hair roots get wet.",
            "Pour water over the right side of your body, then the left side.",
            "Ensure the entire body is washed, including armpits, navel, and between the toes."
        ]
    }
}

export default function GhusulPage() {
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
                <h1 className="text-4xl font-bold tracking-tight text-primary flex items-center justify-center gap-3">
                    <Droplets className="h-10 w-10" />
                    {c.title}
                </h1>
                <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">{c.description}</p>
            </header>
            
            <div className="max-w-4xl mx-auto space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle>{c.obligatoryTitle}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="list-disc list-inside space-y-2">
                            {c.obligatoryItems.map((item, index) => <li key={index}>{item}</li>)}
                        </ul>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{c.sunnahTitle}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="list-disc list-inside space-y-2">
                            {c.sunnahItems.map((item, index) => <li key={index}>{item}</li>)}
                        </ul>
                    </CardContent>
                </Card>
                
                <Card className="border-primary/50">
                    <CardHeader>
                        <CardTitle>{c.pillarsTitle}</CardTitle>
                        <CardDescription>{c.pillarsDescription}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="list-decimal list-inside space-y-2 font-semibold">
                            {c.pillars.map((item, index) => <li key={index}>{item}</li>)}
                        </ul>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Star className="text-yellow-500"/> {c.sunnahMethodTitle}</CardTitle>
                        <CardDescription>{c.sunnahMethodDescription}</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <ol className="list-decimal list-inside space-y-2">
                            {c.steps.map((step, index) => <li key={index}>{step}</li>)}
                        </ol>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
