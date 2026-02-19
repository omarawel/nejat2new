
"use client"

import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowLeft, Globe, Link as LinkIcon, ShieldCheck, Zap, Facebook, Instagram, Twitter, Linkedin, Music, Youtube, CheckCircle2, XCircle } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { extractBrandIntelligence, type BrandDossier } from '@/ai/flows/extract-brand-intelligence';
import { generateSocialPosts, type GeneratePostsOutput } from '@/ai/flows/generate-social-posts';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const channels = [
    { name: "Facebook", icon: Facebook, key: "facebook" },
    { name: "Instagram", icon: Instagram, key: "instagram" },
    { name: "X (Twitter)", icon: Twitter, key: "twitter" },
    { name: "LinkedIn", icon: Linkedin, key: "linkedin", active: true },
    { name: "TikTok", icon: Music, key: "tiktok" },
    { name: "YouTube", icon: Youtube, key: "youtube" },
];

export default function AutopilotCreatorPage() {
    const { language } = useLanguage();
    const router = useRouter();
    const { toast } = useToast();
    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState(false);

    const [url, setUrl] = useState('https://www.nejatpro.com');
    const [isScanning, setIsScanning] = useState(false);
    const [dossier, setDossier] = useState<BrandDossier | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [suggestions, setSuggestions] = useState<GeneratePostsOutput | null>(null);

    useEffect(() => {
        if (loadingAuth) return;
        if (!user) {
            router.push('/login');
            return;
        }
        isAdmin(user.uid).then(setUserIsAdmin);
    }, [user, loadingAuth, router]);

    const handleScan = async () => {
        if (!url) return;
        setIsScanning(true);
        try {
            const result = await extractBrandIntelligence({ url });
            setDossier(result);
            toast({ title: "Scan abgeschlossen", description: "Marken-Intelligence erfolgreich extrahiert." });
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Scan fehlgeschlagen", description: "Fehler beim Analysieren der Website." });
        } finally {
            setIsScanning(false);
        }
    };

    const handleGenerate = async () => {
        if (!dossier) return;
        setIsGenerating(true);
        try {
            const result = await generateSocialPosts({ dossier, channel: "LinkedIn" });
            setSuggestions(result);
            toast({ title: "Vorschläge generiert", description: "Social Media Posts sind bereit zur Überprüfung." });
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Fehler", description: "Generierung fehlgeschlagen." });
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
                    <h1 className="text-4xl font-bold tracking-tight">Autopilot Post Creator</h1>
                </div>
                <p className="text-muted-foreground text-lg">Der generierte Bild soll passend mit Thema sein</p>
            </header>

            {/* Section 1: Website-Scan */}
            <section className="space-y-6">
                <div className="flex items-center gap-4">
                    <div className="h-8 w-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">1</div>
                    <h2 className="text-2xl font-bold">Website-Scan</h2>
                </div>
                <Card className="bg-accent/10 border-accent/20">
                    <CardContent className="p-6 flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-grow">
                            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input 
                                value={url} 
                                onChange={(e) => setUrl(e.target.value)} 
                                placeholder="https://www.ihre-website.de" 
                                className="pl-10 h-12 bg-background/50"
                            />
                        </div>
                        <Button size="lg" onClick={handleScan} disabled={isScanning} className="h-12 px-8">
                            {isScanning ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Globe className="mr-2 h-4 w-4" />}
                            Scan Starten
                        </Button>
                    </CardContent>
                </Card>
            </section>

            {/* Section 2: Kanäle */}
            <section className="space-y-6">
                <div className="flex items-center gap-4">
                    <div className="h-8 w-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">2</div>
                    <h2 className="text-2xl font-bold">Kanäle</h2>
                </div>
                <Card className="bg-accent/10 border-accent/20">
                    <CardHeader>
                        <CardTitle className="text-lg">Account Status & Connections</CardTitle>
                        <CardDescription>Activate your channels so Autopilot can manage them.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {channels.map((ch) => (
                                <div 
                                    key={ch.key} 
                                    className={cn(
                                        "flex flex-col items-center justify-center p-6 rounded-xl border transition-all space-y-4",
                                        ch.active ? "bg-primary/10 border-primary shadow-[0_0_15px_rgba(var(--primary),0.1)]" : "bg-background/40 border-accent/20 opacity-60 hover:opacity-100"
                                    )}
                                >
                                    <ch.icon className={cn("h-8 w-8", ch.active ? "text-primary" : "text-muted-foreground")} />
                                    <div className="text-center">
                                        <p className="font-semibold">{ch.name}</p>
                                        <div className="flex items-center justify-center gap-1 mt-1">
                                            {ch.active ? (
                                                <Badge variant="outline" className="text-[10px] bg-green-500/10 text-green-500 border-green-500/20">
                                                    <CheckCircle2 className="h-3 w-3 mr-1" /> Active
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline" className="text-[10px] bg-muted/50 text-muted-foreground border-transparent">
                                                    <XCircle className="h-3 w-3 mr-1" /> Inactive
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                    <Button variant={ch.active ? "destructive" : "secondary"} size="sm" className="w-full">
                                        {ch.active ? "Disconnect" : "Connect"}
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </section>

            {/* Section 3: Marken-Intelligence Dossier */}
            <section className="space-y-6">
                <div className="flex items-center gap-4">
                    <div className="h-8 w-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">3</div>
                    <h2 className="text-2xl font-bold">Marken-Intelligence Dossier</h2>
                </div>
                <Card className="bg-indigo-950/20 border-indigo-500/30 overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <ShieldCheck className="h-32 w-32" />
                    </div>
                    <CardHeader className="border-b border-indigo-500/20 bg-indigo-500/5">
                        <CardTitle className="flex items-center gap-2">
                            <ShieldCheck className="h-5 w-5 text-indigo-400" />
                            KI Marken-Intelligence
                        </CardTitle>
                        <CardDescription>Vollständiges Dossier aus Ihrer digitalen Präsenz extrahiert.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-8">
                        {isScanning ? (
                            <div className="flex flex-col items-center justify-center py-12 gap-4">
                                <Loader2 className="h-12 w-12 animate-spin text-indigo-400" />
                                <p className="text-indigo-300 animate-pulse font-medium">Analysiere Website-Struktur und Inhalte...</p>
                            </div>
                        ) : dossier ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                <div className="space-y-8">
                                    <div>
                                        <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                                            <Globe className="h-3 w-3" /> Branche
                                        </h4>
                                        <p className="mt-2 text-lg font-medium leading-relaxed">{dossier.industry}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                                            <Zap className="h-3 w-3" /> Mission
                                        </h4>
                                        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{dossier.mission}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                                            <Users className="h-3 w-3" /> Zielgruppe
                                        </h4>
                                        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{dossier.targetGroup}</p>
                                    </div>
                                </div>
                                <div className="space-y-8">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="space-y-2">
                                            <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Marken-Ästhetik</h4>
                                            <div className="flex items-center gap-3 bg-background/40 p-2 rounded-lg border border-indigo-500/20">
                                                <div className="h-10 w-10 rounded-md shadow-lg" style={{ backgroundColor: dossier.aesthetics.primaryColor }}></div>
                                                <code className="text-xs font-bold text-indigo-200">{dossier.aesthetics.primaryColor}</code>
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Stimme & Tonalität</h4>
                                        <div className="mt-2 bg-background/40 p-4 rounded-xl border border-indigo-500/10">
                                            <p className="text-sm italic text-indigo-100/80 leading-relaxed">&quot;{dossier.voiceTone}&quot;</p>
                                            <div className="flex flex-wrap gap-2 mt-4">
                                                {dossier.aesthetics.keywords.map(kw => (
                                                    <Badge key={kw} variant="secondary" className="bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20 text-[10px] border-transparent">
                                                        {kw}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="md:col-span-2">
                                    <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-4">Zentrale Themen</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {dossier.themes.map(theme => (
                                            <Badge key={theme} variant="outline" className="border-indigo-500/20 text-muted-foreground hover:text-indigo-300 hover:border-indigo-500/40 transition-colors">
                                                {theme}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-12 text-muted-foreground border-2 border-dashed border-indigo-500/20 rounded-xl">
                                <Globe className="h-12 w-12 mx-auto mb-4 opacity-20" />
                                <p>Geben Sie eine URL oben ein, um das Marken-Dossier zu erstellen.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </section>

            <div className="flex justify-center pt-8">
                <Button 
                    size="lg" 
                    className="h-14 px-12 text-lg rounded-full shadow-[0_4px_20px_rgba(var(--primary),0.3)] hover:scale-105 transition-transform"
                    disabled={!dossier || isGenerating}
                    onClick={handleGenerate}
                >
                    {isGenerating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Zap className="mr-2 h-5 w-5" />}
                    Post-Vorschläge Generieren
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
                                    Bild mit KI generieren
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
