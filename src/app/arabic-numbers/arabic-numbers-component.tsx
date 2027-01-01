
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pause, Loader2, Eye, EyeOff, Volume2 } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { playArabicVoice, stopArabicVoice } from '@/lib/arabic-voice';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { cn } from '@/lib/utils';

const content = {
    de: {
        title: "Arabische Zahlen",
        description: "Lerne die arabischen Zahlen von 1–20 oder wandle jede Zahl mit direkter arabischer Sprachausgabe um.",
        backToFeatures: "Zurück zu den Funktionen",
        learnTitle: "Lerne die Zahlen 1–20",
        memorize: "Lernen",
        numeral: "Ziffer",
        arabicWord: "Arabisch",
        name: "Name",
        number: "Zahl",
        converterTitle: "Zahlenkonverter",
        converterDescription: "Gib eine beliebige Zahl ein, um ihre arabische Schreibweise und Aussprache zu hören.",
        numberLabel: "Zahl eingeben",
        numberPlaceholder: "z.B. 1995",
        convertButton: "Umwandeln",
        resultTitle: "Ergebnis",
        transliteration: "Transliteration",
        conversionError: "Die Zahl konnte nicht umgewandelt werden. Bitte versuche es mit einer gültigen Zahl.",
        inputRequired: "Bitte gib eine Zahl ein.",
        tooLarge: "Die Zahl ist zu groß. Bitte gib eine Zahl kleiner als 1.000.000 ein.",
        play: "Abspielen",
        stop: "Stoppen"
    },
    en: {
        title: "Arabic Numbers",
        description: "Learn the Arabic numbers from 1–20 or convert any number with built-in Arabic voice pronunciation.",
        backToFeatures: "Back to Features",
        learnTitle: "Learn the Numbers 1–20",
        memorize: "Memorize",
        numeral: "Numeral",
        arabicWord: "Arabic",
        name: "Name",
        number: "Number",
        converterTitle: "Number Converter",
        converterDescription: "Enter any number to learn its Arabic writing and hear its pronunciation.",
        numberLabel: "Enter Number",
        numberPlaceholder: "e.g. 1995",
        convertButton: "Convert",
        resultTitle: "Result",
        transliteration: "Transliteration",
        conversionError: "Could not convert the number. Please try a valid number.",
        inputRequired: "Please enter a number.",
        tooLarge: "Number is too large. Please enter a number less than 1,000,000.",
        play: "Play",
        stop: "Stop"
    }
}

const easternArabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function toEasternArabic(num: number): string {
    return num.toString().split('').map(digit => easternArabicNumerals[parseInt(digit)]).join('');
}

function numberToArabicWords(num: number): string {
    if (num === 0) return 'صِفْر';
    if (num < 0 || num >= 1000000 || !Number.isFinite(num)) return '';

    const units: Record<number, string> = {
        1: 'وَاحِد',
        2: 'اِثْنَان',
        3: 'ثَلَاثَة',
        4: 'أَرْبَعَة',
        5: 'خَمْسَة',
        6: 'سِتَّة',
        7: 'سَبْعَة',
        8: 'ثَمَانِيَة',
        9: 'تِسْعَة',
    };
    const tens: Record<number, string> = {
        10: 'عَشَرَة',
        20: 'عِشْرُون',
        30: 'ثَلَاثُون',
        40: 'أَرْبَعُون',
        50: 'خَمْسُون',
        60: 'سِتُّون',
        70: 'سَبْعُون',
        80: 'ثَمَانُون',
        90: 'تِسْعُون',
    };
    const teens: Record<number, string> = {
        11: 'أَحَدَ عَشَر',
        12: 'اِثْنَا عَشَر',
        13: 'ثَلَاثَةَ عَشَر',
        14: 'أَرْبَعَةَ عَشَر',
        15: 'خَمْسَةَ عَشَر',
        16: 'سِتَّةَ عَشَر',
        17: 'سَبْعَةَ عَشَر',
        18: 'ثَمَانِيَةَ عَشَر',
        19: 'تِسْعَةَ عَشَر',
    };
    const hundredsMap: Record<number, string> = {
        1: 'مِائَة',
        2: 'مِائَتَان',
        3: 'ثَلَاثُمِائَة',
        4: 'أَرْبَعُمِائَة',
        5: 'خَمْسُمِائَة',
        6: 'سِتُّمِائَة',
        7: 'سَبْعُمِائَة',
        8: 'ثَمَانُمِائَة',
        9: 'تِسْعُمِائَة',
    };

    const parts: string[] = [];
    let rem = Math.floor(num);

    if (rem >= 1000) {
        const thousands = Math.floor(rem / 1000);
        if (thousands === 1) parts.push('أَلْف');
        else if (thousands === 2) parts.push('أَلْفَان');
        else if (thousands >= 3 && thousands <= 10) parts.push(`${units[thousands] || tens[thousands]} آلَاف`);
        else parts.push(`${numberToArabicWords(thousands)} أَلْف`);
        rem %= 1000;
    }

    if (rem >= 100) {
        const hundreds = Math.floor(rem / 100);
        parts.push(hundredsMap[hundreds]);
        rem %= 100;
    }

    if (rem > 0) {
        if (rem < 10) {
            parts.push(units[rem]);
        } else if (rem >= 11 && rem <= 19) {
            parts.push(teens[rem]);
        } else if (rem % 10 === 0) {
            parts.push(tens[rem]);
        } else {
            const unit = rem % 10;
            const ten = Math.floor(rem / 10) * 10;
            parts.push(`${units[unit]} وَ${tens[ten]}`);
        }
    }

    return parts.join(' وَ');
}

function numberToWords(num: number, lang: 'de' | 'en'): string {
    if (num === 0) return lang === 'de' ? 'Sifr' : 'Sifr';
    if (num >= 1000000) return '';
    
    const units: Record<number, string> = {
        1: "Wahid", 2: "Ithnan", 3: "Thalatha", 4: "Arba'a", 5: "Khamsa", 6: "Sittah", 7: "Sab'a", 8: "Thamaniyah", 9: "Tis'a"
    };
    const tens: Record<number, string> = {
        10: "Asharah", 20: "Ishrun", 30: "Thalathun", 40: "Arba'un", 50: "Khamsun", 60: "Sittun", 70: "Sab'un", 80: "Thamanun", 90: "Tis'un"
    };
    const teens: Record<number, string> = {
        11: "Ahada Ashar", 12: "Ithna Ashar", 13: "Thalathata Ashar", 14: "Arba'ata Ashar", 15: "Khamsata Ashar", 16: "Sittata Ashar", 17: "Sab'ata Ashar", 18: "Thamaniyata Ashar", 19: "Tis'ata Ashar"
    };

    const words: string[] = [];

    if (num >= 1000) {
        const thousands = Math.floor(num / 1000);
        if (thousands === 1) words.push('Alf');
        else if (thousands === 2) words.push('Alfayn');
        else if (thousands >= 3 && thousands <= 10) words.push(units[thousands] + ' Alaf');
        else {
             words.push(numberToWords(thousands, lang) + ' Alf');
        }
        num %= 1000;
    }

    if (num >= 100) {
        const hundreds = Math.floor(num / 100);
        if (hundreds === 1) words.push("Mi'ah");
        else if (hundreds === 2) words.push("Mi'atayn");
        else words.push(units[hundreds] + " Mi'ah");
        num %= 100;
    }

    if (num > 0) {
        if (num > 0 && words.length > 0) words.push('wa');

        if (num < 10) {
            words.push(units[num]);
        } else if (num >= 11 && num <= 19) {
            words.push(teens[num]);
        } else if (num % 10 === 0) {
            words.push(tens[num]);
        } else {
            const unit = num % 10;
            const ten = Math.floor(num / 10) * 10;
            words.push(units[unit], 'wa', tens[ten]);
        }
    }

    return words.join(' ');
}

const staticNumbers = Array.from({ length: 20 }, (_, i) => {
    const num = i + 1;
    const transliterations = {
        de: numberToWords(num, 'de'),
        en: numberToWords(num, 'en')
    }
    return {
        number: num,
        numeral: toEasternArabic(num),
        arabicWord: numberToArabicWords(num),
        name_de: transliterations.de,
        name_en: transliterations.en,
    };
});

const FormSchema = z.object({
  number: z.coerce.number().min(0, "Number must be positive.").max(999999, "Number must be less than 1,000,000."),
})

export function ArabicNumbersComponent() {
  const { language } = useLanguage();
  const c = content[language === 'en' ? 'en' : 'de'];

  const [result, setResult] = useState<{ numeral: string, arabicWord: string, transliteration: string, original: number } | null>(null);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [loadingAudio, setLoadingAudio] = useState<string | null>(null);
  const [conversionError, setConversionError] = useState<string | null>(null);
  const [hiddenRows, setHiddenRows] = useState<Record<string, boolean>>({});

  useEffect(() => {
    return () => {
      stopArabicVoice();
    };
  }, []);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      number: undefined,
    },
  })

  function onSubmit(data: z.infer<typeof FormSchema>) {
    const num = Math.floor(data.number);
    setConversionError(null);
    setResult(null);

    const transliteration = numberToWords(num, language === 'en' ? 'en' : 'de');
    const arabicWord = numberToArabicWords(num);
    if (!transliteration || !arabicWord) {
        setConversionError(c.tooLarge);
        return;
    }

    const numeral = toEasternArabic(num);
    setResult({ numeral, arabicWord, transliteration, original: num });
  }

  const handlePlayAudio = async (arabicSpeech: string, fallbackText: string, id: string) => {
    if (playingAudio === id) {
      stopArabicVoice();
      setPlayingAudio(null);
      setLoadingAudio(null);
      return;
    }

    setLoadingAudio(id);
    setPlayingAudio(null);

    await playArabicVoice(arabicSpeech, {
      fallbackText,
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

  const toggleRowVisibility = (id: string) => {
    setHiddenRows(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10">
      <header className="text-center mb-4 sm:mb-6">
        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-muted-foreground mt-2 text-lg">{c.description}</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <Card>
            <CardHeader>
                <CardTitle>{c.learnTitle}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {staticNumbers.map((item) => {
                        const id = `static-${item.number}`;
                        const isHidden = hiddenRows[id];
                        const isPlaying = playingAudio === id;
                        const isLoading = loadingAudio === id;
                        const name = language === 'de' ? item.name_de : item.name_en;

                        return (
                            <Card
                              key={id}
                              className={cn(
                                "p-4 flex flex-col items-center justify-between transition-colors",
                                isPlaying && "border-primary bg-primary/5"
                              )}
                            >
                                <p className="text-3xl font-quranic font-bold text-primary">{item.numeral}</p>
                                <div className={cn("text-center mt-2", isHidden && 'opacity-0')}>
                                    <p className="font-semibold">{item.number}</p>
                                    <p className="text-base font-quranic text-foreground/90" dir="rtl">{item.arabicWord}</p>
                                    <p className="text-xs text-muted-foreground">{name}</p>
                                </div>
                                <div className="flex items-center mt-3">
                                    <Button
                                      type="button"
                                      variant={isPlaying ? "secondary" : "ghost"}
                                      size="icon"
                                      onClick={() => handlePlayAudio(item.arabicWord, name, id)}
                                      disabled={isLoading}
                                      aria-label={isPlaying ? c.stop : `${c.play}: ${name}`}
                                      title={isPlaying ? c.stop : c.play}
                                    >
                                        {isLoading ? (
                                          <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : isPlaying ? (
                                          <Pause className="h-4 w-4 text-primary" />
                                        ) : (
                                          <Volume2 className="h-4 w-4" />
                                        )}
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => toggleRowVisibility(id)}
                                      aria-label={c.memorize}
                                    >
                                        {isHidden ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                                    </Button>
                                </div>
                            </Card>
                        )
                    })}
                </div>
            </CardContent>
        </Card>

        <div>
            <Card>
                <CardHeader>
                    <CardTitle>{c.converterTitle}</CardTitle>
                    <CardDescription>{c.converterDescription}</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <FormField
                            control={form.control}
                            name="number"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>{c.numberLabel}</FormLabel>
                                <FormControl>
                                    <Input 
                                        type="number" 
                                        placeholder={c.numberPlaceholder} 
                                        {...field}
                                        value={field.value ?? ''}
                                        onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))}
                                    />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <Button type="submit" className="w-full">{c.convertButton}</Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>

            {result && (
                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle className="flex justify-between items-center">
                            {c.resultTitle}
                            <Button 
                                type="button"
                                variant={playingAudio === `result-${result.original}` ? "secondary" : "ghost"} 
                                size="icon" 
                                onClick={() => handlePlayAudio(result.arabicWord, result.transliteration, `result-${result.original}`)} 
                                disabled={loadingAudio === `result-${result.original}`}
                                aria-label={playingAudio === `result-${result.original}` ? c.stop : c.play}
                                title={playingAudio === `result-${result.original}` ? c.stop : c.play}
                            >
                                {loadingAudio === `result-${result.original}` ? (
                                  <Loader2 className="h-5 w-5 animate-spin" />
                                ) : playingAudio === `result-${result.original}` ? (
                                  <Pause className="h-5 w-5 text-primary" />
                                ) : (
                                  <Volume2 className="h-5 w-5" />
                                )}
                            </Button>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground">{c.numeral}</h3>
                            <p className="text-4xl font-bold text-primary text-right font-quranic">{result.numeral}</p>
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground">{c.arabicWord}</h3>
                            <p className="text-2xl font-quranic text-right text-foreground" dir="rtl">{result.arabicWord}</p>
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground">{c.transliteration}</h3>
                            <p className="text-xl font-semibold">{result.transliteration}</p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {conversionError && (
                <p className="text-destructive text-center mt-4">{conversionError}</p>
            )}
        </div>
      </div>
    </div>
  );
}
