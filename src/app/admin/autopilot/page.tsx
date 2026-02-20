"use client"

import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowLeft, ShieldCheck, Zap, Instagram, Linkedin, Facebook, Twitter, Sparkles, Image as ImageIcon, AlertTriangle, Settings, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { generateSocialPosts } from '@/ai/flows/generate-social-posts';
import { generateImageForPost } from '@/ai/flows/generate-image-for-post';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const channels = [
    { name: "Instagram", icon: Instagram, key: "instagram", active: true },
    { name: "LinkedIn", icon: Linkedin, key: "linkedin", active: true },
    { name: "Facebook", icon: Facebook, key: "facebook" },
    { name: "X (Twitter)", icon: Twitter, key: "twitter" },
];

export default function AutopilotCreatorPage() {
    const { language } = useLanguage();
    const router = useRouter();
    const { toast } = useToast();
    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState(false);

    const [isGenerating, setIsGenerating] = useState(false);
    const [isGeneratingImage, setIsGeneratingImage] = useState<number | null>(null);
    const [data, setData] = useState<any>(null);
    const [selectedChannel, setSelectedChannel] = useState("Instagram");
    const [generatedImages, setGeneratedImages] = useState<Record<number, string>>({});
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (loadingAuth) return;
        if (!user) {
            router.push('/login');
            return;
        }
        isAdmin(user.uid).then(setUserIsAdmin);
    }, [user, loadingAuth, router]);

    const handleGenerate = async () => {
        setIsGenerating(true);
        setError(null);
        setData(null);
        setGeneratedImages({});
        try {
            const result = await generateSocialPosts({ channel: selectedChannel });
            setData(result);
            toast({ title: "Inhalte generiert", description: "Marken-Dossier und 3 Beiträge sind bereit." });
        } catch (err: any) {
            console.error("Post generation error:", err);
            const errorMessage = err.message || "Unbekannter Fehler bei der Generierung.";
            setError(errorMessage);
            
            if (errorMessage.includes("API key not valid") || errorMessage.includes("valid API key") || errorMessage.includes("400")) {
                toast({ 
                    variant: "destructive", 
                    title: "API-Schlüssel fehlt oder ungültig", 
                    description: "Bitte konfiguriere deinen Google AI API-Schlüssel in den Systemeinstellungen." 
                });
            } else {
                toast({ variant: "destructive", title: "Fehler", description: errorMessage });
            }
        } finally {
            setIsGenerating(false);
        }
    };

    const handleCreateImage = async (index: number, concept: string) => {
        setIsGeneratingImage(index);
        try {
            const { imageUrl } = await generateImageForPost({ concept });
            setGeneratedImages(prev => ({ ...prev, [index]: imageUrl }));
            toast({ title: "Bild bereit!", description: "KI hat ein passendes Motiv erstellt." });
        } catch (err: any) {
            console.error("Image generation error:", err);
            toast({ variant: "destructive", title: "Bildfehler", description: err.message });
        } finally {
            setIsGeneratingImage(null);
        }
    };

    if (loadingAuth) {
        return <div className="flex-grow flex items-center justify-center p-4"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
    }

    if (!userIsAdmin) {
        return (
            <div className="flex-grow flex flex-col items-center justify-center p-4 text-center">
                <Card className="max-w-md">
                    <CardHeader>
                        <CardTitle>Zugriff verweigert</CardTitle>
                        <CardDescription>Du hast keine Berechtigung für diese Seite.</CardDescription>
                    </CardHeader>
                    <CardFooter className="justify-center">
                        <Button asChild><Link href="/">Zur Startseite</Link></Button>
                    </CardFooter>
                </Card>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-5xl space-y-12">
            <header className="space-y-2">
                <Button asChild variant="ghost" className="mb-4">
                    <Link href="/admin/dashboard"><ArrowLeft className="mr-2 h-4 w-4" /> Zurück zum Dashboard</Link>
                </Button>
                <div className="flex items-center gap-3">
                    <Zap className="h-8 w-8 text-primary" />
                    <h1 className="text-4xl font-bold tracking-tight">Nejat Autopilot</h1>
                </div>
                <p className="text-muted-foreground text-lg">KI-gestützte Beitragsplanung basierend auf Nejat Pro Intelligence.</p>
            </header>

            {error && (
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Fehler bei der KI-Anfrage</AlertTitle>
                    <AlertDescription className="space-y-4">
                        <p className="font-mono text-xs overflow-auto max-h-32 p-2 bg-black/10 rounded">{error}</p>
                        <div className="space-y-4">
                            <p className="text-sm">Du benötigst einen gültigen Google AI API-Schlüssel.</p>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <Button asChild size="sm" variant="secondary">
                                    <Link href="/admin/system-settings">
                                        <Settings className="mr-2 h-4 w-4" />
                                        Zum API-Setup
                                    </Link>
                                </Button>
                                <Button asChild size="sm" variant="outline">
                                    <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="mr-2 h-4 w-4" />
                                        Kostenlosen API-Key erstellen
                                    </a>
                                </Button>
                            </div>
                        </div>
                    </AlertDescription>
                </Alert>
            )}

            {/* Sektion 1: Dossier */}
            {data && (
                <section className="space-y-6">
                    <div className="flex items-center gap-4">
                        <div className="h-8 w-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">1</div>
                        <h2 className="text-2xl font-bold">Marken-Analyse</h2>
                    </div>
                    <Card className="bg-indigo-950/20 border-indigo-500/30">
                        <CardHeader className="bg-indigo-500/5 border-b border-indigo-500/20">
                            <CardTitle className="flex items-center gap-2 text-indigo-400">
                                <ShieldCheck className="h-5 w-5" />
                                Nejat Pro Dossier
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div>
                                <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Branche</h4>
                                <p className="mt-1 font-medium">{data.brandDossier.industry}</p>
                            </div>
                            <div>
                                <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Zielgruppe</h4>
                                <p className="mt-1 font-medium">{data.brandDossier.targetGroup}</p>
                            </div>
                            <div>
                                <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Mission</h4>
                                <p className="mt-1 text-sm text-muted-foreground">{data.brandDossier.mission}</p>
                            </div>
                        </CardContent>
                    </Card>
                </section>
            )}

            {/* Sektion 2: Kanäle */}
            <section className="space-y-6">
                <div className="flex items-center gap-4">
                    <div className="h-8 w-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">2</div>
                    <h2 className="text-2xl font-bold">Kanal wählen</h2>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {channels.map((ch) => (
                        <div 
                            key={ch.key} 
                            onClick={() => setSelectedChannel(ch.name)}
                            className={cn(
                                "flex flex-col items-center justify-center p-6 rounded-xl border transition-all cursor-pointer",
                                selectedChannel === ch.name ? "bg-primary/10 border-primary shadow-lg" : "bg-card hover:border-primary/40"
                            )}
                        >
                            <ch.icon className={cn("h-8 w-8 mb-2", selectedChannel === ch.name ? "text-primary" : "text-muted-foreground")} />
                            <p className="font-semibold">{ch.name}</p>
                            {ch.active && <Badge variant="outline" className="mt-2 bg-green-500/10 text-green-500 border-green-500/20">Aktiv</Badge>}
                        </div>
                    ))}
                </div>
            </section>

            <div className="flex justify-center">
                <Button 
                    size="lg" 
                    className="h-14 px-12 rounded-full text-lg shadow-xl"
                    disabled={isGenerating}
                    onClick={handleGenerate}
                >
                    {isGenerating ? <Loader2 className="mr-2 animate-spin" /> : <Sparkles className="mr-2" />}
                    Beiträge für {selectedChannel} generieren
                </Button>
            </div>

            {/* Vorschläge */}
            {data && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
                    {data.suggestions.map((s: any, i: number) => (
                        <Card key={i} className="flex flex-col h-full bg-accent/5">
                            <CardHeader>
                                <CardTitle className="text-sm text-primary">Vorschlag {i + 1}</CardTitle>
                            </CardHeader>
                            <CardContent className="flex-grow space-y-4">
                                <p className="text-sm leading-relaxed whitespace-pre-wrap">{s.text}</p>
                                
                                {generatedImages[i] ? (
                                    <div className="relative aspect-square w-full rounded-lg overflow-hidden border">
                                        <Image src={generatedImages[i]} alt="KI Bild" fill className="object-cover" />
                                    </div>
                                ) : (
                                    <div className="p-3 bg-muted/50 rounded-lg text-[10px] text-muted-foreground font-mono">
                                        <p className="font-bold text-primary/80 mb-1 uppercase tracking-tighter">Bild-Konzept (Abstrakt):</p>
                                        {s.imageConcept}
                                    </div>
                                )}
                            </CardContent>
                            <CardFooter>
                                <Button 
                                    variant={generatedImages[i] ? "secondary" : "outline"} 
                                    className="w-full"
                                    disabled={isGeneratingImage === i}
                                    onClick={() => handleCreateImage(i, s.imageConcept)}
                                >
                                    {isGeneratingImage === i ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                        <ImageIcon className="mr-2 h-4 w-4" />
                                    )}
                                    {generatedImages[i] ? "Neu generieren" : "KI-Bild erstellen"}
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
