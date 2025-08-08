"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useLanguage } from '@/components/language-provider';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Star, Droplets, BookOpen, Clock, UserCheck } from 'lucide-react';

const content = {
    de: {
        pageTitle: "Das Freitagsgebet (Salat al-Jumu'ah)",
        pageDescription: "Ein Leitfaden zu den Tugenden, Regeln und der Bedeutung des wichtigsten Gebets der Woche.",
        backToFeatures: "Zurück zu den Funktionen",
        sections: [
            {
                icon: Star,
                title: "Die Bedeutung & Tugenden des Jumu'ah",
                points: [
                    "**Ein wöchentliches Fest:** Der Prophet (ﷺ) beschrieb den Freitag als einen 'Eid' (Festtag) für die Muslime.",
                    "**Sündenvergebung:** 'Wer am Freitag die Ganzkörperwaschung (Ghusl) vollzieht, sich bestmöglich reinigt, sein Haar ölt, Parfüm benutzt, dann zur Moschee geht, nicht zwischen zwei Personen drängt, so viele Gebete verrichtet, wie für ihn bestimmt sind, und schweigt, während der Imam predigt, dem werden seine Sünden zwischen diesem und dem letzten Freitag vergeben.' (Bukhari)",
                    "**Eine Stunde der Erhörung:** Am Freitag gibt es eine Stunde, in der Allah die Bittgebete Seines Dieners erhört, wenn dieser im Gebet steht und um etwas Gutes bittet.",
                ]
            },
            {
                icon: Droplets,
                title: "Etikette & empfohlene Handlungen (Sunan)",
                points: [
                    "**Ghusl vollziehen:** Die Ganzkörperwaschung ist eine stark empfohlene Sunnah.",
                    "**Saubere & beste Kleidung:** Ziehe deine beste und sauberste Kleidung an.",
                    "**Parfüm (für Männer):** Benutze einen angenehmen, alkoholfreien Duft.",
                    "**Miswak benutzen:** Reinige deine Zähne vor dem Gebet.",
                    "**Früh zur Moschee gehen:** Für jeden Schritt zur Moschee gibt es eine große Belohnung.",
                    "**Sura Al-Kahf lesen:** Es wird empfohlen, in der Nacht zum Freitag oder am Freitag selbst die Sure Al-Kahf zu rezitieren.",
                    "**Vermeiden, über die Köpfe der Leute zu steigen:** Finde einen Platz, ohne andere zu stören.",
                    "**Nafl-Gebete verrichten:** Bete freiwillige Gebete, bis der Imam die Kanzel betritt.",
                    "**Schweigend der Khutbah zuhören:** Das Sprechen während der Predigt des Imams ist verboten und mindert den Lohn des Gebets.",
                    "**Vermehrte Segenswünsche (Salawat) auf den Propheten (ﷺ):** Vermehre am Freitag die Segenswünsche auf den Propheten."
                ]
            },
            {
                icon: UserCheck,
                title: "Für wen ist das Gebet eine Pflicht?",
                content: "Das Freitagsgebet ist verpflichtend für jeden Muslim, der männlich, volljährig (mündig), bei gesundem Verstand, frei und nicht auf Reisen (musafir) ist. Für Frauen, Kinder und Reisende ist es nicht verpflichtend, aber sie erhalten Belohnung, wenn sie daran teilnehmen."
            },
            {
                icon: BookOpen,
                title: "Die Khutbah (Predigt)",
                content: "Ein wesentlicher Bestandteil des Jumu'ah-Gebets ist die Khutbah, die vom Imam vor den zwei Rak'at des Gebets gehalten wird. Sie besteht aus zwei Teilen und dient der Ermahnung, der Erinnerung und der Lehre der Muslime. Das aufmerksame Zuhören ist ein integraler Bestandteil des Gottesdienstes."
            }
        ]
    },
    en: {
        pageTitle: "The Friday Prayer (Salat al-Jumu'ah)",
        pageDescription: "A guide to the virtues, rules, and importance of the most significant prayer of the week.",
        backToFeatures: "Back to Features",
        sections: [
            {
                icon: Star,
                title: "The Importance & Virtues of Jumu'ah",
                points: [
                    "**A Weekly Festival:** The Prophet (ﷺ) described Friday as an 'Eid' (festival) for Muslims.",
                    "**Expiation of Sins:** 'Whoever takes a bath on Friday, purifies himself as much as he can, then uses his (hair) oil or perfumes himself with the scent of his house, then proceeds (for the Jumu`ah prayer) and does not separate two persons, and then prays as much as is written for him and remains silent while the Imam is delivering the sermon, his sins between the present and the last Friday will be forgiven.' (Bukhari)",
                    "**An Hour of Acceptance:** 'On Friday there is an hour when, if a Muslim happens to pray at that time and ask Allah for something good, He will give it to him.'",
                ]
            },
            {
                icon: Droplets,
                title: "Etiquette & Recommended Acts (Sunan)",
                points: [
                    "**Performing Ghusl:** The full ritual bath is a highly recommended Sunnah.",
                    "**Clean & Best Clothes:** Wear your best and cleanest clothes.",
                    "**Perfume (for men):** Use a pleasant, non-alcoholic scent.",
                    "**Using Miswak:** Clean your teeth before the prayer.",
                    "**Going Early to the Mosque:** There is a great reward for every step taken towards the mosque.",
                    "**Reading Surah Al-Kahf:** It is recommended to recite Surah Al-Kahf on the night of Friday or on Friday itself.",
                    "**Avoid Stepping Over People:** Find a spot without disturbing others.",
                    "**Performing Nafl Prayers:** Pray voluntary prayers until the Imam ascends the pulpit.",
                    "**Listening Silently to the Khutbah:** Speaking during the Imam's sermon is forbidden and diminishes the reward of the prayer.",
                    "**Increasing Blessings (Salawat) on the Prophet (ﷺ):** Increase the sending of blessings upon the Prophet on Friday."
                ]
            },
            {
                icon: UserCheck,
                title: "For Whom is the Prayer Obligatory?",
                content: "The Friday prayer is obligatory for every Muslim who is male, has reached the age of puberty, is of sound mind, is free, and is not traveling (musafir). It is not obligatory for women, children, and travelers, but they are rewarded if they attend."
            },
            {
                icon: BookOpen,
                title: "The Khutbah (Sermon)",
                content: "An essential part of the Jumu'ah prayer is the Khutbah, delivered by the Imam before the two Rak'at of prayer. It consists of two parts and serves to admonish, remind, and teach the Muslims. Listening attentively is an integral part of the worship."
            }
        ]
    }
}

export default function JummahPage() {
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
            
            <div className="max-w-3xl mx-auto space-y-8">
                {c.sections.map((section, index) => (
                    <Card key={index}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3">
                                <section.icon className="h-7 w-7 text-primary" />
                                {section.title}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {section.content && <p className="text-muted-foreground">{section.content}</p>}
                            {section.points && (
                                <ul className="list-disc list-inside space-y-3">
                                    {section.points.map((point, pIndex) => (
                                        <li key={pIndex} className="text-muted-foreground" dangerouslySetInnerHTML={{ __html: point }}></li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}