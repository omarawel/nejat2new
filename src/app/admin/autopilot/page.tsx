"use client"

import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowLeft, Globe, ShieldCheck, Zap, Facebook, Instagram, Twitter, Linkedin, Music, Youtube, CheckCircle2, Sparkles } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { generateSocialPosts, type GeneratePostsOutput } from '@/ai/flows/generate-social-posts';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const channels = [
    { name: "Facebook", icon: Facebook, key: "facebook" },
    { name: "Instagram", icon: Instagram, key: "instagram", active: true },
    { name: "X (Twitter)", icon: Twitter, key: "twitter" },
    { name: "LinkedIn", icon: Linkedin, key: "linkedin", active: true },
    { name: "TikTok", icon: Music, key: "tiktok" },
    { name: "YouTube", icon: Youtube, key: "youtube" },
];

const brandProfile = {
    industry: "Islamische Technologie",
    mission: "Gläubige weltweit durch Wissen und innovative Technologie auf ihrer spirituellen Reise begleiten.",
    targetGroup: "Globale muslimische Gemeinschaft",
    aesthetics: {
        primaryColor: "#f97316",
        keywords: ["Elegant", "Inspirierend", "Modern", "Spirituell"]
    },
    themes: ["Koran", "Hadith", "Gebetszeiten", "Dua", "KI-Innovation", "Charakterbildung"]
};

export default function AutopilotCreatorPage() {
    const { language } = useLanguage();
    const router = useRouter();
    const { toast } = useToast();
    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState(false);

    const [isGenerating, setIsGenerating] = useState(false);
    const [suggestions, setSuggestions] = useState<GeneratePostsOutput | null>(null);
    const [selectedChannel, setSelectedChannel] = useState("Instagram");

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
        setSuggestions(null);
        try {
            const result = await generateSocialPosts({ channel: selectedChannel });
            setSuggestions(result);
            toast({ 
                title: "Vorschläge generiert", 
                description: `3 Beiträge für ${selectedChannel} wurden erfolgreich erstellt.` 
            });
        } catch (error: any) {
            console.error("Generate Error:", error);
            toast({ 
                variant: "destructive", 
                title: "Generierung fehlgeschlagen", 
                description: error.message || "Ein unerwarteter Fehler ist aufgetreten." 
            });
        } finally {
            setIsGenerating(false);
        }
    };

    if (loadingAuth || !userIsAdmin) {
        return <div className="flex-grow flex items-center justify-center p-4"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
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
                <p className="text-muted-foreground text-lg">Generiere tägliche Beiträge exklusiv für Nejat Pro.</p>
            </header>

            {/* Section 1: Brand Info */}
            <section className="space-y-6">
                <div className="flex items-center gap-4">
                    <div className="h-8 w-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">1</div>
                    <h2 className="text-2xl font-bold">Marken-Profil</h2>
                </div>
                <Card className="bg-indigo-950/20 border-indigo-500/30 overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <ShieldCheck className="h-32 w-32" />
                    </div>
                    <CardHeader className="border-b border-indigo-500/20 bg-indigo-500/5">
                        <CardTitle className="flex items-center gap-2">
                            <ShieldCheck className="h-5 w-5 text-indigo-400" />
                            Nejat Pro Intelligence
                        </CardTitle>
                        <CardDescription>Die KI generiert Beiträge basierend auf diesem Profil.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                            <div className="space-y-8">
                                <div>
                                    <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                                        <Globe className="h-3 w-3" /> Branche
                                    </h4>
                                    <p className="mt-2 text-lg font-medium leading-relaxed">{brandProfile.industry}</p>
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                                        <Zap className="h-3 w-3" /> Mission
                                    </h4>
                                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{brandProfile.mission}</p>
                                </div>
                            </div>
                            <div className="space-y-8">
                                <div>
                                    <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Marken-Ästhetik</h4>
                                    <div className="flex items-center gap-3 bg-background/40 p-2 rounded-lg border border-indigo-500/20 mt-2">
                                        <div className="h-10 w-10 rounded-md shadow-lg" style={{ backgroundColor: brandProfile.aesthetics.primaryColor }}></div>
                                        <code className="text-xs font-bold text-indigo-200">{brandProfile.aesthetics.primaryColor}</code>
                                    </div>
                                    <div className="flex flex-wrap gap-2 mt-4">
                                        {brandProfile.aesthetics.keywords.map(kw => (
                                            <Badge key={kw} variant="secondary" className="bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20 text-[10px] border-transparent">
                                                {kw}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </section>

            {/* Section 2: Channels */}
            <section className="space-y-6">
                <div className="flex items-center gap-4">
                    <div className="h-8 w-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">2</div>
                    <h2 className="text-2xl font-bold">Kanal auswählen</h2>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {channels.map((ch) => (
                        <div 
                            key={ch.key} 
                            onClick={() => setSelectedChannel(ch.name)}
                            className={cn(
                                "flex flex-col items-center justify-center p-6 rounded-xl border transition-all space-y-4 cursor-pointer",
                                selectedChannel === ch.name ? "bg-primary/10 border-primary shadow-[0_0_15px_rgba(var(--primary),0.1)]" : "bg-card border-border hover:border-primary/40"
                            )}
                        >
                            <ch.icon className={cn("h-8 w-8", selectedChannel === ch.name ? "text-primary" : "text-muted-foreground")} />
                            <div className="text-center">
                                <p className="font-semibold">{ch.name}</p>
                                {ch.active && (
                                    <Badge variant="outline" className="text-[10px] bg-green-500/10 text-green-500 border-green-500/20 mt-1">
                                        <CheckCircle2 className="h-3 w-3 mr-1" /> Verbunden
                                    </Badge>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <div className="flex justify-center pt-8">
                <Button 
                    size="lg" 
                    className="h-14 px-12 text-lg rounded-full shadow-[0_4px_20px_rgba(var(--primary),0.3)] hover:scale-105 transition-transform"
                    disabled={isGenerating}
                    onClick={handleGenerate}
                >
                    {isGenerating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Sparkles className="mr-2 h-5 w-5" />}
                    Beiträge für {selectedChannel} generieren
                </Button>
            </div>

            {/* Suggestions Display */}
            {suggestions && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
                    {suggestions.suggestions.map((s, i) => (
                        <Card key={i} className="flex flex-col h-full bg-accent/5 border-accent/20 hover:border-primary/40 transition-colors">
                            <CardHeader>
                                <CardTitle className="text-sm text-primary">Vorschlag {i + 1}</CardTitle>
                            </CardHeader>
                            <CardContent className="flex-grow space-y-4">
                                <p className="text-sm leading-relaxed whitespace-pre-wrap">{s.text}</p>
                                <div className="p-3 bg-muted/50 rounded-lg text-[10px] text-muted-foreground font-mono">
                                    <p className="font-bold text-primary/80 mb-1">KI BILD-PROMPT:</p>
                                    {s.imagePrompt}
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button variant="outline" className="w-full">
                                    Bild generieren & posten
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
