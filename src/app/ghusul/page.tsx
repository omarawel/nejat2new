
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useLanguage } from '@/components/language-provider';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Droplets, Star, Heart } from 'lucide-react';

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
        ],
        duaTitle: "Dua & Dhikr während des Ghusl",
        duaDescription: "Obwohl es keine spezifischen Bittgebete gibt, die während des Ghusl gesprochen werden müssen (außer der Basmala am Anfang und der Shahada am Ende), ist es eine Zeit der Reinigung und Reflexion. Es wird empfohlen, Allah im Herzen zu gedenken und um Vergebung und Reinheit zu bitten. Das Wichtigste ist die aufrichtige Absicht.",
        duaContent: "Nach dem Abschluss des Wudu (das Teil des Ghusl ist) und nach dem gesamten Ghusl kann man das gleiche Dua wie nach dem normalen Wudu sprechen:",
        dua: {
            arabic: "أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ. اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ.",
            transliteration: "Ash-hadu an la ilaha illallah, wahdahu la sharika lah, wa ash-hadu anna Muhammadan 'abduhu wa rasuluh. Allahumma-j'alni minat-tawwabina waj'alni minal-mutatahhirin.",
            translation: "Ich bezeuge, dass es keine Gottheit gibt außer Allah allein, ohne Partner, und ich bezeuge, dass Muhammad Sein Diener und Gesandter ist. O Allah, mache mich zu einem derjenigen, die bereuen, und mache mich zu einem derjenigen, die sich reinigen."
        }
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
        ],
        duaTitle: "Dua & Dhikr during Ghusl",
        duaDescription: "Although there are no specific supplications that must be recited during Ghusl (other than the Basmala at the beginning and the Shahada at the end), it is a time for purification and reflection. It is recommended to remember Allah in one's heart and ask for forgiveness and purity. The most important thing is the sincere intention.",
        duaContent: "After completing Wudu (which is part of Ghusl) and after the entire Ghusl, one can say the same dua as after the normal Wudu:",
        dua: {
            arabic: "أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ. اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ.",
            transliteration: "Ash-hadu an la ilaha illallah, wahdahu la sharika lah, wa ash-hadu anna Muhammadan 'abduhu wa rasuluh. Allahumma-j'alni minat-tawwabina waj'alni minal-mutatahhirin.",
            translation: "I bear witness that there is no deity but Allah alone, with no partner, and I bear witness that Muhammad is His servant and His Messenger. O Allah, make me among those who repent and make me among those who purify themselves."
        }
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

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Heart className="text-pink-500"/> {c.duaTitle}</CardTitle>
                         <CardDescription>{c.duaDescription}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="mb-4">{c.duaContent}</p>
                         <div className="bg-muted/50 p-4 rounded-md space-y-2">
                             <p className="text-xl font-quranic text-right">{c.dua.arabic}</p>
                             <p className="text-sm text-muted-foreground italic">{c.dua.transliteration}</p>
                             <p>&quot;{c.dua.translation}&quot;</p>
                         </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
