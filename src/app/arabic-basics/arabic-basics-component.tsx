
"use client"

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff, Pause, Loader2, Volume2 } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { cn } from '@/lib/utils';
import { playArabicVoice, stopArabicVoice } from '@/lib/arabic-voice';

const alphabet = [
  { letter: 'ا', spokenAr: 'أَلِف', name_de: 'Alif', name_en: 'Alif', forms: { isolated: 'ا', final: 'ـا', medial: 'ـا', initial: 'ا' } },
  { letter: 'ب', spokenAr: 'بَاء', name_de: 'Ba', name_en: 'Ba', forms: { isolated: 'ب', final: 'ـب', medial: 'ـبـ', initial: 'بـ' } },
  { letter: 'ت', spokenAr: 'تَاء', name_de: 'Ta', name_en: 'Ta', forms: { isolated: 'ت', final: 'ـت', medial: 'ـتـ', initial: 'تـ' } },
  { letter: 'ث', spokenAr: 'ثَاء', name_de: 'Tha', name_en: 'Tha', forms: { isolated: 'ث', final: 'ـث', medial: 'ـثـ', initial: 'ثـ' } },
  { letter: 'ج', spokenAr: 'جِيم', name_de: 'Jim', name_en: 'Jim', forms: { isolated: 'ج', final: 'ـج', medial: 'ـجـ', initial: 'جـ' } },
  { letter: 'ح', spokenAr: 'حَاء', name_de: 'Ha', name_en: 'Ha', forms: { isolated: 'ح', final: 'ـح', medial: 'ـحـ', initial: 'حـ' } },
  { letter: 'خ', spokenAr: 'خَاء', name_de: 'Kha', name_en: 'Kha', forms: { isolated: 'خ', final: 'ـخ', medial: 'ـخـ', initial: 'خـ' } },
  { letter: 'د', spokenAr: 'دَال', name_de: 'Dal', name_en: 'Dal', forms: { isolated: 'د', final: 'ـد', medial: 'ـد', initial: 'د' } },
  { letter: 'ذ', spokenAr: 'ذَال', name_de: 'Dhal', name_en: 'Dhal', forms: { isolated: 'ذ', final: 'ـذ', medial: 'ـذ', initial: 'ذ' } },
  { letter: 'ر', spokenAr: 'رَاء', name_de: 'Ra', name_en: 'Ra', forms: { isolated: 'ر', final: 'ـر', medial: 'ـر', initial: 'ر' } },
  { letter: 'ز', spokenAr: 'زَاي', name_de: 'Zain', name_en: 'Zain', forms: { isolated: 'ز', final: 'ـز', medial: 'ـز', initial: 'ز' } },
  { letter: 'س', spokenAr: 'سِين', name_de: 'Sin', name_en: 'Sin', forms: { isolated: 'س', final: 'ـس', medial: 'ـسـ', initial: 'سـ' } },
  { letter: 'ش', spokenAr: 'شِين', name_de: 'Shin', name_en: 'Shin', forms: { isolated: 'ش', final: 'ـش', medial: 'ـشـ', initial: 'شـ' } },
  { letter: 'ص', spokenAr: 'صَاد', name_de: 'Sad', name_en: 'Sad', forms: { isolated: 'ص', final: 'ـص', medial: 'ـصـ', initial: 'صـ' } },
  { letter: 'ض', spokenAr: 'ضَاد', name_de: 'Dad', name_en: 'Dad', forms: { isolated: 'ض', final: 'ـض', medial: 'ـضـ', initial: 'ضـ' } },
  { letter: 'ط', spokenAr: 'طَاء', name_de: 'Taa', name_en: 'Taa', forms: { isolated: 'ط', final: 'ـط', medial: 'ـطـ', initial: 'طـ' } },
  { letter: 'ظ', spokenAr: 'ظَاء', name_de: 'Dha', name_en: 'Dha', forms: { isolated: 'ظ', final: 'ـظ', medial: 'ـظـ', initial: 'ظـ' } },
  { letter: 'ع', spokenAr: 'عَيْن', name_de: 'Ain', name_en: 'Ain', forms: { isolated: 'ع', final: 'ـع', medial: 'ـعـ', initial: 'عـ' } },
  { letter: 'غ', spokenAr: 'غَيْن', name_de: 'Ghain', name_en: 'Ghain', forms: { isolated: 'غ', final: 'ـغ', medial: 'ـغـ', initial: 'غـ' } },
  { letter: 'ف', spokenAr: 'فَاء', name_de: 'Fa', name_en: 'Fa', forms: { isolated: 'ف', final: 'ـف', medial: 'ـفـ', initial: 'فـ' } },
  { letter: 'ق', spokenAr: 'قَاف', name_de: 'Qaf', name_en: 'Qaf', forms: { isolated: 'ق', final: 'ـق', medial: 'ـقـ', initial: 'قـ' } },
  { letter: 'ك', spokenAr: 'كَاف', name_de: 'Kaf', name_en: 'Kaf', forms: { isolated: 'ك', final: 'ـك', medial: 'ـكـ', initial: 'كـ' } },
  { letter: 'ل', spokenAr: 'لَام', name_de: 'Lam', name_en: 'Lam', forms: { isolated: 'ل', final: 'ـل', medial: 'ـلـ', initial: 'لـ' } },
  { letter: 'م', spokenAr: 'مِيم', name_de: 'Mim', name_en: 'Mim', forms: { isolated: 'م', final: 'ـم', medial: 'ـمـ', initial: 'مـ' } },
  { letter: 'ن', spokenAr: 'نُون', name_de: 'Nun', name_en: 'Nun', forms: { isolated: 'ن', final: 'ـن', medial: 'ـنـ', initial: 'نـ' } },
  { letter: 'ه', spokenAr: 'هَاء', name_de: 'Ha (Kreis)', name_en: 'Ha (Circle)', forms: { isolated: 'ه', final: 'ـه', medial: 'ـهـ', initial: 'هـ' } },
  { letter: 'و', spokenAr: 'وَاو', name_de: 'Waw', name_en: 'Waw', forms: { isolated: 'و', final: 'ـو', medial: 'ـو', initial: 'و' } },
  { letter: 'ي', spokenAr: 'يَاء', name_de: 'Ya', name_en: 'Ya', forms: { isolated: 'ي', final: 'ـي', medial: 'ـيـ', initial: 'يـ' } },
];

const otherSymbols = [
    { section: 'short_vowels', title_de: 'Kurzvokale (Harakat)', title_en: 'Short Vowels (Harakat)', items: [
        { symbol: 'ـَ', spokenAr: 'فَتْحَة، بَ', name: 'Fatha', sound_de: 'kurzer "a" Laut', sound_en: 'short "a" sound' },
        { symbol: 'ـِ', spokenAr: 'كَسْرَة، بِ', name: 'Kasra', sound_de: 'kurzer "i" Laut', sound_en: 'short "i" sound' },
        { symbol: 'ـُ', spokenAr: 'ضَمَّة، بُ', name: 'Damma', sound_de: 'kurzer "u" Laut', sound_en: 'short "u" sound' },
    ]},
    { section: 'tanwin', title_de: 'Nunation (Tanwin)', title_en: 'Nunation (Tanwin)', items: [
        { symbol: 'ـً', spokenAr: 'فَتْحَتَان، بًا', name: 'Fathatan', sound_de: '"an" Laut', sound_en: '"an" sound' },
        { symbol: 'ـٍ', spokenAr: 'كَسْرَتَان، بٍ', name: 'Kasratan', sound_de: '"in" Laut', sound_en: '"in" sound' },
        { symbol: 'ـٌ', spokenAr: 'ضَمَّتَان، بٌ', name: 'Dammatan', sound_de: '"un" Laut', sound_en: '"un" sound' },
    ]},
    { section: 'long_vowels', title_de: 'Langvokale (Madd)', title_en: 'Long Vowels (Madd)', items: [
        { symbol: 'ـَا', spokenAr: 'مَدّ بِالأَلِف، بَا', name: 'Fatha + Alif', sound_de: 'langer "a" Laut', sound_en: 'long "a" sound' },
        { symbol: 'ـِي', spokenAr: 'مَدّ بِاليَاء، بِي', name: 'Kasra + Ya', sound_de: 'langer "i" Laut', sound_en: 'long "i" sound' },
        { symbol: 'ـُو', spokenAr: 'مَدّ بِالوَاو، بُو', name: 'Damma + Waw', sound_de: 'langer "u" Laut', sound_en: 'long "u" sound' },
    ]},
    { section: 'other_marks', title_de: 'Andere Zeichen', title_en: 'Other Marks', items: [
        { symbol: 'ـْ', spokenAr: 'سُكُون، أَبْ', name: 'Sukun', sound_de: 'kein Vokal', sound_en: 'no vowel' },
        { symbol: 'ـّ', spokenAr: 'شَدَّة، أَبَّ', name: 'Shadda', sound_de: 'verdoppelt den Konsonanten', sound_en: 'doubles the consonant' },
    ]},
]

const content = {
    de: {
        title: "Arabische Grundlagen",
        description: "Lerne das arabische Alphabet, Vokale und wichtige Zeichen mit direkter arabischer Sprachausgabe.",
        backToFeatures: "Zurück zu den Funktionen",
        alphabet: "Das Alphabet",
        letter: "Buchstabe",
        name: "Name",
        initial: "Anfang",
        medial: "Mitte",
        final: "Ende",
        isolated: "Isoliert",
        memorize: "Lernen",
        symbol: "Symbol",
        sound: "Laut",
        play: "Abspielen",
        stop: "Stoppen"
    },
    en: {
        title: "Arabic Basics",
        description: "Learn the Arabic alphabet, vowels, and important marks with built-in Arabic voice pronunciation.",
        backToFeatures: "Back to Features",
        alphabet: "The Alphabet",
        letter: "Letter",
        name: "Name",
        initial: "Initial",
        medial: "Medial",
        final: "Final",
        isolated: "Isolated",
        memorize: "Memorize",
        symbol: "Symbol",
        sound: "Sound",
        play: "Play",
        stop: "Stop"
    }
}

export function ArabicBasicsComponent() {
  const { language } = useLanguage();
  const c = content[language === 'en' ? 'en' : 'de'];
  const [hiddenRows, setHiddenRows] = useState<Record<string, boolean>>({});

  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [loadingAudio, setLoadingAudio] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopArabicVoice();
    };
  }, []);

  const toggleRowVisibility = (id: string) => {
    setHiddenRows(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePlayAudio = async (arabicSpeech: string, fallbackLabel: string, id: string) => {
    if (playingAudio === id) {
      stopArabicVoice();
      setPlayingAudio(null);
      setLoadingAudio(null);
      return;
    }

    setLoadingAudio(id);
    setPlayingAudio(null);

    await playArabicVoice(arabicSpeech, {
      fallbackText: fallbackLabel,
      lang: 'ar',
      rate: 0.9,
      onStart: () => {
        setLoadingAudio(null);
        setPlayingAudio(id);
      },
      onEnd: () => {
        setLoadingAudio(null);
        setPlayingAudio((current) => (current === id ? null : current));
      },
      onError: () => {
        setLoadingAudio(null);
        setPlayingAudio((current) => (current === id ? null : current));
      },
    });
  };
    
  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10">
      <header className="text-center mb-4 sm:mb-6">
        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-muted-foreground mt-2 text-lg">{c.description}</p>
      </header>
      
      <Card className="mb-12">
        <CardHeader>
          <CardTitle>{c.alphabet}</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-center text-lg">{c.letter}</TableHead>
                <TableHead className="text-center">{c.name}</TableHead>
                <TableHead className="text-center">{c.initial}</TableHead>
                <TableHead className="text-center">{c.medial}</TableHead>
                <TableHead className="text-center">{c.final}</TableHead>
                <TableHead className="text-center">{c.isolated}</TableHead>
                <TableHead className="text-center">{c.play}</TableHead>
                <TableHead className="text-center">{c.memorize}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alphabet.map((char) => {
                const id = char.letter;
                const isHidden = hiddenRows[id];
                const isPlaying = playingAudio === id;
                const isLoading = loadingAudio === id;
                const name = language === 'de' ? char.name_de : char.name_en;
                return (
                    <TableRow key={id} className={cn("text-center", isPlaying && "bg-primary/5")}>
                    <TableCell className="text-3xl font-quranic font-bold text-primary">{char.letter}</TableCell>
                    <TableCell className={cn(isHidden && 'opacity-0')}>{name}</TableCell>
                    <TableCell className={cn("text-2xl font-quranic", isHidden && 'opacity-0')}>{char.forms.initial}</TableCell>
                    <TableCell className={cn("text-2xl font-quranic", isHidden && 'opacity-0')}>{char.forms.medial}</TableCell>
                    <TableCell className={cn("text-2xl font-quranic", isHidden && 'opacity-0')}>{char.forms.final}</TableCell>
                    <TableCell className={cn("text-2xl font-quranic", isHidden && 'opacity-0')}>{char.forms.isolated}</TableCell>
                    <TableCell>
                         <Button
                           type="button"
                           variant={isPlaying ? "secondary" : "ghost"}
                           size="icon"
                           onClick={() => handlePlayAudio(char.spokenAr, name, id)}
                           disabled={isLoading}
                           aria-label={isPlaying ? c.stop : `${c.play}: ${name}`}
                           title={isPlaying ? c.stop : c.play}
                         >
                            {isLoading ? (
                              <Loader2 className="h-5 w-5 animate-spin" />
                            ) : isPlaying ? (
                              <Pause className="h-5 w-5 text-primary" />
                            ) : (
                              <Volume2 className="h-5 w-5" />
                            )}
                        </Button>
                    </TableCell>
                    <TableCell>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => toggleRowVisibility(id)}
                          aria-label={c.memorize}
                        >
                            {isHidden ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </Button>
                    </TableCell>
                    </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {otherSymbols.map(section => {
            const title = language === 'de' ? section.title_de : section.title_en;
            return (
                <Card key={section.section}>
                    <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{c.symbol}</TableHead>
                                    <TableHead>{c.name}</TableHead>
                                    <TableHead>{c.sound}</TableHead>
                                    <TableHead className="text-right">{c.play}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {section.items.map(item => {
                                    const id = item.name;
                                    const sound = language === 'de' ? item.sound_de : item.sound_en;
                                    const isPlaying = playingAudio === id;
                                    const isLoading = loadingAudio === id;
                                    return (
                                        <TableRow key={id} className={cn(isPlaying && "bg-primary/5")}>
                                            <TableCell className="text-3xl font-quranic">{item.symbol}</TableCell>
                                            <TableCell>{item.name}</TableCell>
                                            <TableCell>{sound}</TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                  type="button"
                                                  variant={isPlaying ? "secondary" : "ghost"}
                                                  size="icon"
                                                  onClick={() => handlePlayAudio(item.spokenAr, item.name, id)}
                                                  disabled={isLoading}
                                                  aria-label={isPlaying ? c.stop : `${c.play}: ${item.name}`}
                                                  title={isPlaying ? c.stop : c.play}
                                                >
                                                     {isLoading ? (
                                                       <Loader2 className="h-5 w-5 animate-spin" />
                                                     ) : isPlaying ? (
                                                       <Pause className="h-5 w-5 text-primary" />
                                                     ) : (
                                                       <Volume2 className="h-5 w-5" />
                                                     )}
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )
        })}
      </div>
    </div>
  );
}
