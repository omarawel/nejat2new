
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ExternalLink, Book, Video, Loader2 } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getFeaturedArticles, getFeaturedVideos, type IslamHouseItem } from '@/lib/islamhouse';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRouter } from 'next/navigation';

const content = {
    de: {
        pageTitle: "Islamische Bibliothek",
        pageDescription: "Durchstöbere eine kuratierte Sammlung von Artikeln und Videos aus vertrauenswürdigen Quellen.",
        backToFeatures: "Zurück zu den Funktionen",
        articles: "Artikel",
        videos: "Videos",
        by: "von",
        view: "Ansehen",
        loading: "Inhalt wird geladen...",
        error: "Inhalt konnte nicht geladen werden."
    },
    en: {
        pageTitle: "Islamic Library",
        pageDescription: "Browse a curated collection of articles and videos from trusted sources.",
        backToFeatures: "Back to Features",
        articles: "Articles",
        videos: "Videos",
        by: "by",
        view: "View",
        loading: "Loading content...",
        error: "Failed to load content."
    }
};

const ItemCard = ({ item, c }: { item: IslamHouseItem, c: typeof content.de }) => (
    <Card className="flex flex-col">
        <CardHeader>
            <CardTitle>{item.title}</CardTitle>
            <CardDescription>{c.by} {item.prepared_by.map(author => author.title).join(', ')}</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
            <p className="text-muted-foreground text-sm line-clamp-3">{item.description}</p>
        </CardContent>
        <CardFooter>
            <Button asChild variant="secondary" className="w-full">
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                    {c.view} <ExternalLink className="ml-2 h-4 w-4" />
                </a>
            </Button>
        </CardFooter>
    </Card>
);


export default function IslamicLibraryPage() {
    const { language } = useLanguage();
    const c = content[language];
    const router = useRouter();
    
    const [articles, setArticles] = useState<IslamHouseItem[]>([]);
    const [videos, setVideos] = useState<IslamHouseItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const [articleData, videoData] = await Promise.all([
                    getFeaturedArticles(language),
                    getFeaturedVideos(language)
                ]);
                setArticles(articleData);
                setVideos(videoData);
            } catch (err) {
                console.error(err);
                setError(c.error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [language, c.error]);

    const renderContent = (items: IslamHouseItem[]) => {
        if (loading) {
            return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => <Card key={i}><CardHeader><CardTitle><div className="h-6 bg-muted rounded-md w-3/4"></div></CardTitle><CardDescription><div className="h-4 bg-muted rounded-md w-1/2"></div></CardDescription></CardHeader><CardContent><div className="space-y-2"><div className="h-4 bg-muted rounded"></div><div className="h-4 bg-muted rounded w-5/6"></div></div></CardContent><CardFooter><div className="h-10 bg-muted rounded-md w-full"></div></CardFooter></Card>)}
                </div>
            )
        }
        if (error) return <p className="text-destructive text-center">{error}</p>

        return (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map(item => <ItemCard key={item.id} item={item} c={c}/>)}
            </div>
        )
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <Button onClick={() => router.back()} variant="ghost" className="mb-8">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {c.backToFeatures}
            </Button>
            <header className="text-center mb-12">
                <h1 className="text-4xl font-bold tracking-tight text-primary">
                    {c.pageTitle}
                </h1>
                <p className="text-muted-foreground mt-2 text-lg">{c.pageDescription}</p>
            </header>

             <Tabs defaultValue="articles" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-8">
                    <TabsTrigger value="articles"><Book className="mr-2 h-4 w-4"/>{c.articles}</TabsTrigger>
                    <TabsTrigger value="videos"><Video className="mr-2 h-4 w-4"/>{c.videos}</TabsTrigger>
                </TabsList>
                <TabsContent value="articles">
                    {renderContent(articles)}
                </TabsContent>
                <TabsContent value="videos">
                    {renderContent(videos)}
                </TabsContent>
            </Tabs>
        </div>
    );
}
