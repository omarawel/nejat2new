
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
import { Metadata } from 'next';
import { placeholderImages } from '@/app/lib/placeholder-images';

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

export default function IslamicArtPage() {
    const { language } = useLanguage();
    const [content, setContent] = useState<LanguageContent | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getPageContent('islamic-art', language)
            .then(data => {
                setContent(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [language]);
    
    if (loading) {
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
    
    if (!content) {
        // Handle error case
        return <div>Error loading content.</div>
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <Button asChild variant="ghost" className="mb-8">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {language === 'de' ? 'Zurück zu den Funktionen' : 'Back to Features'}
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
                                <div className="relative w-full h-64 mb-4 rounded-lg overflow-hidden">
                                     <Image 
                                        src={imageData.src} 
                                        alt={section.title} 
                                        fill
                                        className="object-cover" 
                                        data-ai-hint={imageData.hint}
                                     />
                                </div>
                                <p className="text-muted-foreground">{section.content}</p>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
        </div>
    );
}

export const metadata: Metadata = {
    title: "Islamic Art & Culture",
    description: "Explore the rich history and diverse forms of Islamic art, from intricate calligraphy and geometric patterns to majestic architecture. Understand the spiritual significance and beauty behind these timeless traditions.",
    openGraph: {
        title: "Discover the World of Islamic Art | Nejat Pro",
        description: "A visual and educational journey into the calligraphy, geometry, and architecture that define Islamic artistic expression.",
    },
};
