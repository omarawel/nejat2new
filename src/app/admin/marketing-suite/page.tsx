"use client"

import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { isAdmin } from '@/lib/admin';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Sparkles, Megaphone, ArrowLeft, Image as ImageIcon, Copy, Check, Instagram, Facebook, Linkedin, Twitter, MessageSquare } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { generateMarketingContent, type MarketingOutput } from '@/ai/flows/marketing-suite-flow';
import { generateMarketingImage } from '@/ai/flows/marketing-image-flow';
import { generateFallbackPosts } from '@/lib/marketing-fallback';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function MarketingSuitePage() {
    const { language } = useLanguage();
    const router = useRouter();
    const { toast } = useToast();
    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState(false);

    // Form State
    const [theme, setTheme] = useState('');
    const [targetLang, setTargetLang] = useState<'en' | 'de'>(language === 'de' ? 'de' : 'en');
    const [style, setStyle] = useState('professional');
    const [context, setContext] = useState('');

    // Generation State
    const [isGenerating, setIsGenerating] = useState(false);
    const [isGeneratingImage, setIsGeneratingImage] = useState(false);
    const [result, setResult] = useState<MarketingOutput | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (loadingAuth) return;
        if (!user) {
            router.push('/login');
            return;
        }
        isAdmin(user.uid).then(setUserIsAdmin);
    }, [user, loadingAuth, router]);

    const handleGenerate = async () => {
        if (!theme) return;
        setIsGenerating(true);
        setResult(null);
        setImageUrl(null);

        try {
            // Text Generation with Fallback Logic
            let marketingData: MarketingOutput;
            try {
                marketingData = await generateMarketingContent({ theme, language: targetLang, style, context });
            } catch (aiError) {
                console.warn("AI unreachable, switching to resilience fallback.");
                marketingData = generateFallbackPosts(theme, targetLang);
                toast({ title: "Resilience Mode", description: "Inhalt wurde über Sicherheits-Logik generiert." });
            }
            setResult(marketingData);
            setIsGenerating(false);

            // Image Generation (Parallel/Sequential)
            setIsGeneratingImage(true);
            try {
                const img = await generateMarketingImage(marketingData.imagePrompt);
                setImageUrl(img);
            } catch (imgError) {
                console.error("Image generation failed", imgError);
                toast({ variant: "destructive", title: "Bildfehler", description: "Bild konnte nicht erstellt werden." });
            } finally {
                setIsGeneratingImage(false);
            }

        } catch (error) {
            console.error("Critical failure", error);
            setIsGenerating(false);
            setIsGeneratingImage(false);
        }
    };

    const copyToClipboard = (textToCopy?: string) => {
        if (!result) return;
        const text = textToCopy || `${result.headline}\n\n${result.body}\n\n${result.callToAction}`;
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (loadingAuth) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="animate-spin" /></div>;
    if (!userIsAdmin) return null;

    return (
        <div className="min-h-screen bg-black text-white p-4 md:p-8">
            <header className="max-w-7xl mx-auto mb-12 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button onClick={() => router.push('/admin/dashboard')} variant="ghost" size="icon" className="text-white hover:bg-white/10">
                        <ArrowLeft />
                    </Button>
                    <div className="flex items-center gap-3">
                        <div className="bg-yellow-500 p-2 rounded-md">
                            <Megaphone className="text-black h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold">AI Marketing Suite</h1>
                            <p className="text-gray-400 text-sm">Premium-Content für Weltmarken & Social Media Kanäle.</p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Configuration Sidebar */}
                <div className="lg:col-span-4">
                    <Card className="bg-[#111] border-white/10 text-white">
                        <CardContent className="p-6 space-y-6">
                            <div className="space-y-2">
                                <h2 className="text-xl font-bold">Kampagne konfigurieren</h2>
                                <p className="text-gray-500 text-sm">Wählen Sie ein strategisches Thema aus unseren Features.</p>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Fokus-Thema</Label>
                                    <Select value={theme} onValueChange={setTheme}>
                                        <SelectTrigger className="bg-black border-white/20">
                                            <SelectValue placeholder="Thema wählen..." />
                                        </SelectTrigger>
                                        <SelectContent className="bg-[#111] border-white/20 text-white">
                                            <SelectItem value="Der Heilige Koran">Heiliger Koran (Digitaler Zugriff)</SelectItem>
                                            <SelectItem value="Gebetszeiten & Pünktlichkeit">Gebetszeiten & Pünktlichkeit</SelectItem>
                                            <SelectItem value="KI-Gelehrter & Wissen">KI-Gelehrter (Interaktives Lernen)</SelectItem>
                                            <SelectItem value="Dua-Generator">Dua-Generator (Persönliche Gebete)</SelectItem>
                                            <SelectItem value="Halal/Haram KI-Checker">Halal/Haram KI-Checker</SelectItem>
                                            <SelectItem value="Prophetische Medizin">Prophetische Medizin & Gesundheit</SelectItem>
                                            <SelectItem value="Auswendiglernen & Hifz">Auswendiglernen-Tool (Hifz)</SelectItem>
                                            <SelectItem value="Hatim & Gemeinschaft">Hatim (Gemeinsames Lesen)</SelectItem>
                                            <SelectItem value="Qibla Kompass">Qibla Kompass & Ausrichtung</SelectItem>
                                            <SelectItem value="Die 25 Propheten">Die 25 Propheten (Geschichten)</SelectItem>
                                            <SelectItem value="Hisnul Muslim">Hisnul Muslim (Bittgebete)</SelectItem>
                                            <SelectItem value="Islamische Erziehung">Islamische Erziehung (Tarbiyah)</SelectItem>
                                            <SelectItem value="Zakat Rechner">Zakat Rechner & Finanzen</SelectItem>
                                            <SelectItem value="Spirituelle Exzellenz">Allgemein: Spirituelle Exzellenz</SelectItem>
                                            <SelectItem value="Innere Ruhe finden">Allgemein: Innere Ruhe finden</SelectItem>
                                            <SelectItem value="Gemeinschaft & Ummah">Allgemein: Gemeinschaft & Ummah</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Sprache</Label>
                                        <Select value={targetLang} onValueChange={(v: any) => setTargetLang(v)}>
                                            <SelectTrigger className="bg-black border-white/20">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="bg-[#111] border-white/20 text-white">
                                                <SelectItem value="en">English</SelectItem>
                                                <SelectItem value="de">Deutsch</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Stil</Label>
                                        <Select value={style} onValueChange={setStyle}>
                                            <SelectTrigger className="bg-black border-white/20">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="bg-[#111] border-white/20 text-white">
                                                <SelectItem value="professional">Professional (Apple style)</SelectItem>
                                                <SelectItem value="visionary">Visionary (Nike style)</SelectItem>
                                                <SelectItem value="emotional">Emotional (Human-centric)</SelectItem>
                                                <SelectItem value="minimalist">Minimalist (Clean & Deep)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label>Strategischer Kontext (optional)</Label>
                                    <Textarea 
                                        value={context}
                                        onChange={(e) => setContext(e.target.value)}
                                        placeholder="z.B. Fokus auf Ramadan, Fokus auf neue Nutzer oder eine spezielle Geschichte..." 
                                        className="bg-black border-white/20 h-24"
                                    />
                                </div>

                                <Button 
                                    onClick={handleGenerate}
                                    disabled={isGenerating || !theme}
                                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold h-12"
                                >
                                    {isGenerating ? <Loader2 className="animate-spin mr-2" /> : <Sparkles className="mr-2 h-4 w-4" />}
                                    Marketing-Paket erstellen
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Preview Area */}
                <div className="lg:col-span-8">
                    {!result && !isGenerating ? (
                        <div className="h-full min-h-[500px] border-2 border-dashed border-white/10 rounded-3xl flex flex-col items-center justify-center text-center p-12 bg-white/5">
                            <Sparkles className="h-16 w-16 text-yellow-500/20 mb-6" />
                            <h3 className="text-2xl font-bold text-gray-300">Visionär arbeiten</h3>
                            <p className="text-gray-500 max-w-sm mt-2">Lassen Sie Gemini eine Markengeschichte entwerfen, die Ihre Kunden begeistert.</p>
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in fade-in duration-700">
                            {/* Visual Asset */}
                            <div className="relative aspect-video w-full rounded-3xl overflow-hidden bg-white/5 border border-white/10 shadow-2xl">
                                {isGeneratingImage ? (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/40 backdrop-blur-sm">
                                        <div className="relative">
                                            <Loader2 className="h-12 w-12 animate-spin text-yellow-500" />
                                            <ImageIcon className="absolute inset-0 m-auto h-5 w-5 text-yellow-500" />
                                        </div>
                                        <p className="text-yellow-500 font-mono text-sm tracking-widest uppercase">Imagen 4 is rendering...</p>
                                    </div>
                                ) : imageUrl ? (
                                    <Image src={imageUrl} alt="Marketing Visual" fill sizes="(max-width: 1024px) 100vw, 66vw" className="object-cover" />
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center text-gray-600">
                                        <ImageIcon className="h-12 w-12 opacity-20" />
                                    </div>
                                )}
                            </div>

                            {/* Content Assets */}
                            <Tabs defaultValue="brand" className="w-full">
                                <TabsList className="bg-[#111] border border-white/10 p-1 mb-4 h-auto flex flex-wrap gap-1">
                                    <TabsTrigger value="brand" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black">Brand Story</TabsTrigger>
                                    <TabsTrigger value="instagram" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black"><Instagram className="h-4 w-4 mr-2" />Instagram</TabsTrigger>
                                    <TabsTrigger value="tiktok" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black"><MessageSquare className="h-4 w-4 mr-2" />TikTok</TabsTrigger>
                                    <TabsTrigger value="facebook" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black"><Facebook className="h-4 w-4 mr-2" />Facebook</TabsTrigger>
                                    <TabsTrigger value="x" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black"><Twitter className="h-4 w-4 mr-2" />X</TabsTrigger>
                                    <TabsTrigger value="linkedin" className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black"><Linkedin className="h-4 w-4 mr-2" />LinkedIn</TabsTrigger>
                                </TabsList>

                                <TabsContent value="brand">
                                    <Card className="bg-[#111] border-white/10 text-white overflow-hidden">
                                        <CardContent className="p-8">
                                            <div className="flex justify-between items-start mb-8">
                                                <Badge variant="outline" className="text-yellow-500 border-yellow-500/50 px-3 py-1">Core Identity</Badge>
                                                <Button onClick={() => copyToClipboard()} variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                                                    {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                                                </Button>
                                            </div>
                                            {result && (
                                                <div className="space-y-6">
                                                    <h2 className="text-4xl md:text-5xl font-bold tracking-tight">{result.headline}</h2>
                                                    <p className="text-xl text-gray-400 leading-relaxed font-light">{result.body}</p>
                                                    <Button className="bg-white text-black hover:bg-gray-200 font-bold px-8 rounded-full">
                                                        {result.callToAction}
                                                    </Button>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                </TabsContent>

                                {['instagram', 'tiktok', 'facebook', 'x', 'linkedin'].map((platform) => (
                                    <TabsContent key={platform} value={platform}>
                                        <Card className="bg-[#111] border-white/10 text-white">
                                            <CardContent className="p-8">
                                                <div className="flex justify-between items-start mb-6">
                                                    <Badge variant="outline" className="text-yellow-500 border-yellow-500/50 capitalize">{platform} Post</Badge>
                                                    <Button onClick={() => copyToClipboard(result?.socialPosts[platform as keyof typeof result.socialPosts])} variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                                                        {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                                                    </Button>
                                                </div>
                                                <p className="text-lg leading-relaxed whitespace-pre-wrap text-gray-300">
                                                    {result?.socialPosts[platform as keyof typeof result.socialPosts]}
                                                </p>
                                            </CardContent>
                                        </Card>
                                    </TabsContent>
                                ))}
                            </Tabs>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
