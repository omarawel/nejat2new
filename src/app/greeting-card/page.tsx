
"use client"

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download, Wand2, ArrowLeft, Loader2, Sparkles, AlertTriangle } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { toPng } from 'html-to-image';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { generateGreetingCard } from '@/ai/flows/generate-greeting-card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { checkAndDecrementQuota, getUserQuota, UserQuota } from '@/lib/user-usage';
import { UpgradeInlineAlert } from '@/components/upgrade-inline-alert';
import { useRouter } from 'next/navigation';


const greetings = {
    de: {
        eid: "Eid Mubarak! Möge Allah deine guten Taten annehmen.",
        ramadan: "Ramadan Mubarak! Ich wünsche dir einen gesegneten Monat voller Frieden und Besinnung.",
        nikah: "Herzlichen Glückwunsch zur Nikah! Möge Allah eure Ehe mit Liebe und Segen erfüllen.",
        jumuah: "Möge Allah dir an diesem gesegneten Freitag Frieden, Barmherzigkeit und unendliche Segnungen schenken.",
    },
    en: {
        eid: "Eid Mubarak! May Allah accept your good deeds.",
        ramadan: "Ramadan Mubarak! Wishing you a blessed month of peace and reflection.",
        nikah: "Congratulations on your Nikah! May Allah bless your marriage with love and happiness.",
        jumuah: "May Allah grant you peace, mercy, and infinite blessings on this blessed Friday.",
    }
}

type OccasionKey = keyof typeof greetings['de'];
type ThemeKey = 'emerald' | 'sapphire' | 'gold' | 'rose' | 'night';


const content = {
    de: {
        title: "Grußkarten-Generator",
        description: "Erstelle und teile wunderschöne islamische Grußkarten für besondere Anlässe.",
        backToFeatures: "Zurück zu den Funktionen",
        occasion: "Anlass",
        eid: "Eid",
        ramadan: "Ramadan",
        nikah: "Hochzeit (Nikah)",
        jumuah: "Jumu'ah",
        customMessage: "Persönliche Nachricht",
        customMessagePlaceholder: "Deine persönliche Nachricht hier...",
        from: "Von",
        fromPlaceholder: "Dein Name",
        theme: "Design-Thema",
        themes: {
            emerald: "Smaragd",
            sapphire: "Saphir",
            gold: "Gold",
            rose: "Rose",
            night: "Nacht",
        },
        preview: "Vorschau",
        download: "Karte herunterladen",
        aiSectionTitle: "Mit KI gestalten",
        aiPromptLabel: "Zusätzliche Wünsche für KI",
        aiPromptPlaceholder: "z.B. 'Eine elegante Karte mit goldenen Laternen' oder 'Ein fröhlicher Text für Kinder'",
        aiGenerate: "Mit KI erstellen",
        aiGenerating: "Wird erstellt...",
        aiError: "Fehler bei der KI-Generierung. Bitte versuche es erneut."
    },
    en: {
        title: "Greeting Card Generator",
        description: "Create and share beautiful Islamic greeting cards for special occasions.",
        backToFeatures: "Back to Features",
        occasion: "Occasion",
        eid: "Eid",
        ramadan: "Ramadan",
        nikah: "Wedding (Nikah)",
        jumuah: "Jumu'ah",
        customMessage: "Personal Message",
        customMessagePlaceholder: "Your personal message here...",
        from: "From",
        fromPlaceholder: "Your Name",
        theme: "Design Theme",
        themes: {
            emerald: "Emerald",
            sapphire: "Sapphire",
            gold: "Gold",
            rose: "Rose",
            night: "Night",
        },
        preview: "Preview",
        download: "Download Card",
        aiSectionTitle: "Design with AI",
        aiPromptLabel: "Additional wishes for AI",
        aiPromptPlaceholder: "e.g. 'An elegant card with golden lanterns' or 'A cheerful text for children'",
        aiGenerate: "Create with AI",
        aiGenerating: "Creating...",
        aiError: "AI generation failed. Please try again."
    }
}

const OccasionHeadings: Record<OccasionKey, string> = {
    eid: 'Eid Mubarak',
    ramadan: 'Ramadan Mubarak',
    nikah: 'Nikah Mubarak',
    jumuah: 'Jumu\'ah Mubarak',
}

const jumuahDua = {
    arabic: 'اللَّهُمَّ اجْعَلْ هَذَا الْيَوْمَ فَرَجًا لِكُلِّ مَهْمُومٍ، وَشِفَاءً لِكُلِّ مَرِيضٍ، وَرَحْمَةً لِكُلِّ مَيِّتٍ.',
    german: 'O Allah, mach diesen Tag zu einer Erleichterung für alle Bekümmerten, Heilung für alle Kranken und Barmherzigkeit für alle Verstorbenen. 🤍',
    english: 'O Allah, make this day a relief for every distressed person, a cure for every sick person, and a mercy for every deceased person. 🤍'
}

export default function GreetingCardPage() {
    const { language } = useLanguage();
    const c = content[language] || content.de;
    const cardRef = useRef<HTMLDivElement>(null);
    const router = useRouter();

    const [occasion, setOccasion] = useState<OccasionKey>('jumuah');
    const [customMessage, setCustomMessage] = useState('');
    const [fromName, setFromName] = useState('Omar Awel');
    const [theme, setTheme] = useState<ThemeKey>('emerald');

    const [aiPrompt, setAiPrompt] = useState('');
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [aiError, setAiError] = useState<string | null>(null);

    const [user, authLoading] = useAuthState(auth);
    const [quota, setQuota] = useState<UserQuota | null>(null);

     useEffect(() => {
        if (!authLoading) {
            getUserQuota(user?.uid || null).then(setQuota);
        }
    }, [user, authLoading]);

    const handleDownload = () => {
        if (cardRef.current === null) return;

        toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 })
            .then((dataUrl) => {
                const link = document.createElement('a');
                link.download = `greeting-card-${occasion}.png`;
                link.href = dataUrl;
                link.click();
            })
            .catch((err) => {
                console.error('oops, something went wrong!', err);
            });
    };
    
    const handleAiGenerate = async () => {
        setIsGenerating(true);
        setAiError(null);

         const quotaResult = await checkAndDecrementQuota(user?.uid || null);
        if (!quotaResult.success) {
            setQuota(quotaResult.quota);
            setIsGenerating(false);
            return;
        }
        setQuota(quotaResult.quota);

        try {
            const result = await generateGreetingCard({ occasion, customPrompt: aiPrompt });
            setCustomMessage(result.message);
            setGeneratedImage(result.imageUrl);
        } catch (error) {
            console.error(error);
            setAiError(c.aiError);
        } finally {
            setIsGenerating(false);
        }
    }

    const heading = OccasionHeadings[occasion];
    const message = customMessage || greetings[language as keyof typeof greetings][occasion];
    const canSubmit = quota ? quota.remaining > 0 : true;

    const themeClasses: Record<ThemeKey, string> = {
        emerald: 'from-emerald-600 to-emerald-800 text-white',
        sapphire: 'from-blue-700 to-blue-900 text-white',
        gold: 'from-amber-400 to-amber-600 text-black',
        rose: 'from-rose-500 to-rose-700 text-white',
        night: 'from-gray-800 to-black text-white'
    };

    const fullMessage = occasion === 'jumuah' && !customMessage 
        ? `${message}\n${jumuahDua.arabic}\n${language === 'de' ? jumuahDua.german : jumuahDua.english}`
        : message;

    const scaleFactor = Math.max(0.5, 1 - (Math.max(0, fullMessage.length - 150) / 500));


    return (
        <div className="container mx-auto px-4 py-8">
            <Button onClick={() => router.back()} variant="ghost" className="mb-8">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {c.backToFeatures}
            </Button>
            <header className="text-center mb-12">
                 <h1 className="text-4xl font-bold tracking-tight text-primary">
                    {c.title}
                </h1>
                <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">{c.description}</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                <Card>
                    <CardHeader>
                        <CardTitle>Karte gestalten</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="occasion">{c.occasion}</Label>
                                <Select value={occasion} onValueChange={(v) => setOccasion(v as OccasionKey)}>
                                    <SelectTrigger id="occasion">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="eid">{c.eid}</SelectItem>
                                        <SelectItem value="ramadan">{c.ramadan}</SelectItem>
                                        <SelectItem value="nikah">{c.nikah}</SelectItem>
                                        <SelectItem value="jumuah">{c.jumuah}</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="theme">{c.theme}</Label>
                                <Select value={theme} onValueChange={(v) => setTheme(v as ThemeKey)}>
                                    <SelectTrigger id="theme">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="emerald">{c.themes.emerald}</SelectItem>
                                        <SelectItem value="sapphire">{c.themes.sapphire}</SelectItem>
                                        <SelectItem value="gold">{c.themes.gold}</SelectItem>
                                        <SelectItem value="rose">{c.themes.rose}</SelectItem>
                                        <SelectItem value="night">{c.themes.night}</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                         <div>
                            <Label htmlFor="customMessage">{c.customMessage}</Label>
                            <Textarea
                                id="customMessage"
                                placeholder={c.customMessagePlaceholder}
                                value={customMessage}
                                onChange={(e) => setCustomMessage(e.target.value)}
                            />
                        </div>
                        <div>
                            <Label htmlFor="fromName">{c.from}</Label>
                            <Input
                                id="fromName"
                                placeholder={c.fromPlaceholder}
                                value={fromName}
                                onChange={(e) => setFromName(e.target.value)}
                            />
                        </div>
                        
                        <div className="pt-4 border-t">
                            <h3 className="text-lg font-semibold mb-2 flex items-center gap-2"><Sparkles className="text-primary"/> {c.aiSectionTitle}</h3>
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="ai-prompt">{c.aiPromptLabel}</Label>
                                    <Textarea id="ai-prompt" value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder={c.aiPromptPlaceholder} />
                                </div>
                                 <UpgradeInlineAlert quota={quota} isLoggedIn={!!user} />
                                <Button onClick={handleAiGenerate} disabled={isGenerating || !canSubmit} className="w-full">
                                    {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                                    {isGenerating ? c.aiGenerating : c.aiGenerate}
                                </Button>
                                {aiError && (
                                    <Alert variant="destructive">
                                        <AlertTriangle className="h-4 w-4" />
                                        <AlertTitle>Error</AlertTitle>
                                        <AlertDescription>{c.aiError}</AlertDescription>
                                    </Alert>
                                )}
                            </div>
                        </div>

                    </CardContent>
                </Card>
                
                <div className="space-y-4">
                    <Card>
                        <CardHeader><CardTitle>{c.preview}</CardTitle></CardHeader>
                        <CardContent>
                             <div
                                ref={cardRef}
                                className={cn(
                                    "w-full aspect-[9/16] rounded-lg p-3 flex flex-col justify-between text-center shadow-lg relative overflow-hidden bg-gradient-to-br",
                                    themeClasses[theme]
                                )}
                                style={generatedImage ? { 
                                    backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.8), rgba(0,0,0,0.1)), url(${generatedImage})`, 
                                    backgroundSize: 'cover', 
                                    backgroundPosition: 'center'
                                } : {}}
                            >
                                <div className="absolute -inset-1 border-4 border-white/30 rounded-lg m-2 pointer-events-none opacity-50"></div>
                                
                                <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-white/50 rounded-tl-lg"></div>
                                <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-white/50 rounded-tr-lg"></div>
                                <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-white/50 rounded-bl-lg"></div>
                                <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-white/50 rounded-br-lg"></div>

                                 <div className="z-10 flex-grow flex flex-col justify-center items-center gap-2 py-8 px-2">
                                     <h2 className="text-3xl md:text-4xl font-bold tracking-wider" style={{ fontFamily: "'Cinzel', serif", fontSize: `${2.0 * scaleFactor}rem`, lineHeight: `${2.25 * scaleFactor}rem` }}>{heading.toUpperCase()}</h2>
                                    <div className="h-px w-20 bg-current opacity-50 my-2"></div>
                                    <p className="max-w-xs" style={{ fontSize: `${0.9 * scaleFactor}rem`, lineHeight: `${1.4 * scaleFactor}rem` }}>{message}</p>
                                    {occasion === 'jumuah' && !customMessage && (
                                        <div className="mt-4">
                                            <p className="leading-relaxed" style={{ fontFamily: "'Times New Roman', Times, serif", fontSize: `${1.1 * scaleFactor}rem`, lineHeight: `${1.6 * scaleFactor}rem` }}>{jumuahDua.arabic}</p>
                                            <p className="mt-2 opacity-80" style={{ fontSize: `${0.7 * scaleFactor}rem`, lineHeight: `${1 * scaleFactor}rem` }}>{language === 'de' ? jumuahDua.german : jumuahDua.english}</p>
                                        </div>
                                    )}
                                </div>
                                <div className="z-10">
                                    {fromName && <p className="text-lg font-semibold mt-4" style={{ fontFamily: "'Cinzel', serif" }}>- {fromName}</p>}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                     <Button onClick={handleDownload} className="w-full" size="lg" disabled={isGenerating}>
                        <Download className="mr-2 h-5 w-5" />
                        {c.download}
                    </Button>
                </div>
            </div>
        </div>
    );
}

    