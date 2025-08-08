
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Handshake, Gift, Megaphone, CheckCircle, Mail } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';

const content = {
    de: {
        pageTitle: "Nejat Ambassador Programm",
        pageDescription: "Werde Teil unserer Mission, den Islam zugänglicher zu machen, und erhalte exklusive Vorteile.",
        backToFeatures: "Zurück zu den Funktionen",
        sections: {
            whatIsIt: {
                icon: Handshake,
                title: "Was ist das Ambassador-Programm?",
                content: "Unser Ambassador-Programm ist eine Partnerschaft mit leidenschaftlichen Mitgliedern unserer Community, die unsere Vision teilen. Als Ambassador hilfst du uns, Nejat Pro bekannt zu machen, und repräsentierst unsere Werte von Wissen, Gemeinschaft und spirituellem Wachstum."
            },
            benefits: {
                icon: Gift,
                title: "Deine Vorteile als Ambassador",
                points: [
                    "Kostenloser lebenslanger Zugang zu Nejat Pro.",
                    "Früher Zugriff auf neue Features und die Möglichkeit, die Entwicklung mitzugestalten.",
                    "Exklusive Inhalte und Materialien, die du mit deiner Community teilen kannst.",
                    "Ein direkter Draht zu unserem Team für Feedback und Ideen.",
                    "Die immense Belohnung (Ajr) dafür, andere zum Guten einzuladen."
                ]
            },
            responsibilities: {
                icon: Megaphone,
                title: "Deine Rolle",
                points: [
                    "Teile unsere App und Inhalte aktiv auf deinen sozialen Netzwerken oder in deiner lokalen Community (Moschee, Freundeskreis).",
                    "Gib uns regelmäßig konstruktives Feedback zur Verbesserung der App.",
                    "Sei ein positives Vorbild und repräsentiere die Werte des Islam und von Nejat Pro.",
                    "Hilf uns dabei, eine einladende und unterstützende Community aufzubauen."
                ]
            },
            howToApply: {
                icon: CheckCircle,
                title: "Wie du dich bewirbst",
                content: "Wenn du dich für den Islam begeisterst, gerne auf andere zugehst und unsere Mission unterstützen möchtest, dann bist du genau richtig! Sende uns eine E-Mail, in der du dich kurz vorstellst und erklärst, warum du ein guter Nejat Ambassador wärst.",
                buttonText: "Bewirb dich jetzt per E-Mail",
                email: "ambassador@nejat.com"
            }
        }
    },
    en: {
        pageTitle: "Nejat Ambassador Program",
        pageDescription: "Become part of our mission to make Islam more accessible and receive exclusive benefits.",
        backToFeatures: "Back to Features",
        sections: {
            whatIsIt: {
                icon: Handshake,
                title: "What is the Ambassador Program?",
                content: "Our Ambassador Program is a partnership with passionate members of our community who share our vision. As an Ambassador, you help us spread the word about Nejat Pro and represent our values of knowledge, community, and spiritual growth."
            },
            benefits: {
                icon: Gift,
                title: "Your Benefits as an Ambassador",
                points: [
                    "Free lifetime access to Nejat Pro.",
                    "Early access to new features and the opportunity to help shape development.",
                    "Exclusive content and materials to share with your community.",
                    "A direct line to our team for feedback and ideas.",
                    "The immense reward (Ajr) for inviting others to good."
                ]
            },
            responsibilities: {
                icon: Megaphone,
                title: "Your Role",
                points: [
                    "Actively share our app and content on your social networks or in your local community (mosque, circle of friends).",
                    "Provide us with regular constructive feedback to improve the app.",
                    "Be a positive role model and represent the values of Islam and Nejat Pro.",
                    "Help us build a welcoming and supportive community."
                ]
            },
            howToApply: {
                icon: CheckCircle,
                title: "How to Apply",
                content: "If you are passionate about Islam, enjoy connecting with others, and want to support our mission, then you are a perfect fit! Send us an email briefly introducing yourself and explaining why you would be a great Nejat Ambassador.",
                buttonText: "Apply Now via Email",
                email: "ambassador@nejat.com"
            }
        }
    }
};

export default function AmbassadorPage() {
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

            <div className="max-w-4xl mx-auto space-y-8">
                {Object.values(c.sections).map((section, index) => {
                    const Icon = section.icon;
                    return (
                        <Card key={index}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-3">
                                    <Icon className="h-7 w-7 text-primary" />
                                    {section.title}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground mb-4">{section.content}</p>
                                {section.points && (
                                    <ul className="list-disc list-inside space-y-2">
                                        {section.points.map((point, pIndex) => (
                                            <li key={pIndex}>{point}</li>
                                        ))}
                                    </ul>
                                )}
                                {section.buttonText && section.email && (
                                    <Button asChild className="mt-4">
                                        <a href={`mailto:${section.email}`}>
                                            <Mail className="mr-2 h-4 w-4" />
                                            {section.buttonText}
                                        </a>
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
