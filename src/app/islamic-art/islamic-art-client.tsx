
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Palette } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { getPageContent } from '@/lib/content';
import { Skeleton } from '@/components/ui/skeleton';
import placeholderImages from '@/app/lib/placeholder-images.json';

interface Section {
    key: string;
    title: string;
    content: string;
    image?: string;
    hint?: string;
}

interface LanguageContent {
    title: string;
    description: string;
    sections: Section[];
}

const FALLBACK_CONTENT: Record<"de" | "en", LanguageContent> = {
    de: {
        title: "Islamische Kunst & Ästhetik",
        description: "Entdecke die zeitlose Schönheit islamischer Kalligrafie, geometrischer Harmonie und sakraler Architektur aus über vierzehn Jahrhunderten Kulturgeschichte.",
        sections: [
            {
                key: "calligraphy",
                title: "Arabische Kalligrafie (Chatt)",
                content: "Die Kalligrafie nimmt in der islamischen Kunst den höchsten Rang ein, da sie das geoffenbarte Wort des Korans in visueller Vollendung bewahrt. Von der eckigen Kufi-Schrift früher Handschriften bis zur fließenden Eleganz von Naskh, Thuluth und Diwani verbindet sie spirituelle Hingabe mit mathematischer Proportion.",
            },
            {
                key: "geometry",
                title: "Geometrische Muster & Arabesken",
                content: "Ausgehend von einem einzigen Kreis entstehen kunstvolle Sternpolygone und sich unendlich fortsetzende Muster. Sie symbolisieren die Einheit (Tauhid), Ordnung und Unendlichkeit der Schöpfung und schmücken Moscheen, Manuskripte, Holz- und Keramikarbeiten von Andalusien bis Zentralasien.",
            },
            {
                key: "architecture",
                title: "Islamische Architektur",
                content: "Kuppeln, Innenhöfe, Muqarnas-Gewölbe und lichtdurchflutete Gebetshallen prägen die Baukunst der islamischen Welt. Bauwerke wie die Alhambra in Granada, die Blaue Moschee in Istanbul oder die Moschee von Córdoba zeigen meisterhafte Akustik, Lichtführung und Harmonie mit der Natur.",
            },
        ],
    },
    en: {
        title: "Islamic Art & Aesthetics",
        description: "Explore the timeless beauty of Islamic calligraphy, geometric harmony, and sacred architecture spanning more than fourteen centuries of heritage.",
        sections: [
            {
                key: "calligraphy",
                title: "Arabic Calligraphy (Khatt)",
                content: "Calligraphy holds the highest place in Islamic visual heritage as the artistic vessel for the revealed text of the Quran. From the monumental Kufic script of early manuscripts to the flowing grace of Naskh, Thuluth, and Diwani, it unites spiritual devotion with disciplined proportion.",
            },
            {
                key: "geometry",
                title: "Geometric Patterns & Arabesque",
                content: "Constructed from a single circle and compass divisions, intricate star polygons and infinitely repeating tessellations express unity (Tawhid), balance, and order in creation—adorning mosques, illuminated manuscripts, carved wood, and tilework from Andalusia to Central Asia.",
            },
            {
                key: "architecture",
                title: "Islamic Architecture",
                content: "Domes, tranquil courtyards, muqarnas vaults, and light-filled prayer halls define Islamic architectural tradition. Landmarks such as the Alhambra in Granada, the Blue Mosque in Istanbul, and the Great Mosque of Córdoba showcase extraordinary acoustics, natural cooling, and spatial serenity.",
            },
        ],
    },
};

export default function IslamicArtClientPage() {
    const { language } = useLanguage();
    const langKey: "de" | "en" = language === "en" ? "en" : "de";
    const [content, setContent] = useState<LanguageContent>(FALLBACK_CONTENT[langKey]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        setContent(FALLBACK_CONTENT[langKey]);
        getPageContent('islamic-art', langKey)
            .then(data => {
                if (!active) return;
                if (data && Array.isArray(data.sections) && data.sections.length > 0) {
                    setContent(data);
                }
                setLoading(false);
            })
            .catch(() => {
                if (!active) return;
                setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [langKey]);
    
    if (loading && !content) {
        return (
            <div className="container mx-auto px-4 py-8">
                <Skeleton className="h-8 w-32 mb-8" />
                <header className="text-center mb-12">
                    <Skeleton className="h-10 w-64 mx-auto mb-4" />
                    <Skeleton className="h-6 w-full max-w-2xl mx-auto" />
                </header>
                <div className="max-w-3xl mx-auto space-y-8">
                    {[...Array(3)].map((_, i) => (
                         <Card key={i}>
                            <CardHeader>
                                <Skeleton className="h-8 w-48 mb-2" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-40 w-full" />
                                <Skeleton className="h-20 w-full mt-4" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <Button asChild variant="ghost" className="mb-8">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {langKey === 'de' ? 'Zurück zu den Funktionen' : 'Back to Features'}
                </Link>
            </Button>
            <header className="text-center mb-12">
                <h1 className="text-4xl font-bold tracking-tight text-primary flex items-center justify-center gap-3">
                   <Palette className="h-10 w-10"/> {content.title}
                </h1>
                <p className="text-muted-foreground mt-2 text-lg max-w-3xl mx-auto">{content.description}</p>
            </header>
            
            <div className="max-w-3xl mx-auto space-y-8">
                {content.sections.map((section) => {
                    const imageData = placeholderImages.islamic_art[section.key as keyof typeof placeholderImages.islamic_art];
                    return (
                        <Card key={section.key}>
                            <CardHeader>
                                <h2 className="text-2xl font-semibold">{section.title}</h2>
                            </CardHeader>
                            <CardContent>
                                {imageData?.src && (
                                    <div className="relative w-full h-64 mb-4 rounded-lg overflow-hidden">
                                        <Image 
                                            src={imageData.src} 
                                            alt={section.title} 
                                            fill
                                            sizes="(max-width: 768px) 100vw, 768px"
                                            className="object-cover" 
                                            referrerPolicy="no-referrer"
                                            data-ai-hint={imageData.hint}
                                        />
                                    </div>
                                )}
                                <p className="text-muted-foreground leading-relaxed">{section.content}</p>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
        </div>
    );
}
