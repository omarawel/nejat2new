"use client"

import { useState, useMemo } from 'react';
import { useLanguage } from '@/components/language-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Calendar as CalendarIcon, Moon } from 'lucide-react';
import Link from 'next/link';

const hijriMonths = [
  { num: 1, name: 'Muharram', de: 'Erster Monat des islamischen Jahres; der 10. Tag ist Aschura.', en: 'First month of the Islamic year; the 10th day is Ashura.' },
  { num: 2, name: 'Safar', de: 'Zweiter Monat des Mondkalenders.', en: 'Second month of the Islamic lunar calendar.' },
  { num: 3, name: 'Rabi al-Awwal', de: 'Monat der Geburt und Auswanderung (Hijra) des Propheten Muhammad (ﷺ).', en: 'Month of the birth and Hijrah of Prophet Muhammad (ﷺ).' },
  { num: 4, name: 'Rabi ath-Thani', de: 'Vierter Monat des Hijri-Kalenders.', en: 'Fourth month of the Hijri calendar.' },
  { num: 5, name: 'Jumada al-Ula', de: 'Fünfter Monat des islamischen Jahres.', en: 'Fifth month of the Islamic year.' },
  { num: 6, name: 'Jumada ath-Thaniya', de: 'Sechster Monat des islamischen Jahres.', en: 'Sixth month of the Islamic year.' },
  { num: 7, name: 'Rajab', de: 'Einer der vier heiligen Monate; Zeit besonderer spiritueller Besinnung.', en: 'One of the four sacred months; a time of heightened devotion.' },
  { num: 8, name: 'Shaban', de: 'Monat der Vorbereitung auf den gesegneten Monat Ramadan.', en: 'Month of spiritual preparation ahead of Ramadan.' },
  { num: 9, name: 'Ramadan', de: 'Der Fastenmonat und Monat der Offenbarung des Heiligen Korans.', en: 'The blessed month of fasting and the revelation of the Holy Quran.' },
  { num: 10, name: 'Shawwal', de: 'Beginnt mit dem Fest des Fastenbrechens (Eid al-Fitr).', en: 'Opens with the celebration of Eid al-Fitr.' },
  { num: 11, name: 'Dhul Qadah', de: 'Einer der vier heiligen Monate vor der Pilgerfahrt.', en: 'One of the four sacred months preceding the Hajj season.' },
  { num: 12, name: 'Dhul Hijjah', de: 'Monat der Pilgerfahrt (Haddsch), des Tages von Arafat und von Eid al-Adha.', en: 'Month of the Hajj pilgrimage, the Day of Arafah, and Eid al-Adha.' },
];

const content = {
  de: {
    title: 'Islamischer Hijri-Kalender',
    subtitle: 'Aktuelles Hijri-Datum, gregorianisch-islamischer Datumsumrechner und Übersicht aller zwölf Mondmonate.',
    back: 'Zurück zu den Funktionen',
    todayHijri: 'Heutiges islamisches Datum',
    todayGregorian: 'Gregorianisches Datum',
    converterTitle: 'Datumsumrechner (Gregorianisch → Hijri)',
    converterDesc: 'Wähle ein beliebiges Datum, um das entsprechende Hijri-Datum zu ermitteln.',
    convertedLabel: 'Entsprechendes Hijri-Datum',
    monthsTitle: 'Die 12 Monate des islamischen Kalenders',
    moreMonthsLink: 'Mehr über islamische Monate & Festtage',
    note: 'Hinweis: Da der islamische Kalender ein reiner Mondkalender mit 354–355 Tagen ist, können lokale Mondsichtungen um ±1 Tag abweichen.',
  },
  en: {
    title: 'Islamic Hijri Calendar',
    subtitle: 'Today’s Islamic date, Gregorian-to-Hijri converter, and an overview of all twelve lunar months.',
    back: 'Back to Features',
    todayHijri: 'Today’s Islamic Date',
    todayGregorian: 'Gregorian Date',
    converterTitle: 'Date Converter (Gregorian → Hijri)',
    converterDesc: 'Select any calendar date to view its corresponding Hijri lunar date.',
    convertedLabel: 'Corresponding Hijri Date',
    monthsTitle: 'The 12 Months of the Islamic Calendar',
    moreMonthsLink: 'Explore Islamic Months & Sacred Days',
    note: 'Note: Because the Islamic calendar follows lunar cycles (354–355 days per year), local moon-sighting declarations may vary by ±1 day.',
  },
};

function formatHijriDate(date: Date, lang: 'de' | 'en'): string {
  try {
    return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE-u-ca-islamic-umalqura' : 'en-US-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toDateString();
  }
}

export default function HijriCalendarPage() {
  const { language } = useLanguage();
  const c = content[language] || content.de;

  const today = useMemo(() => new Date(), []);
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });

  const todayHijri = useMemo(() => formatHijriDate(today, language), [today, language]);
  const todayGreg = useMemo(
    () =>
      new Intl.DateTimeFormat(language === 'de' ? 'de-DE' : 'en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(today),
    [today, language]
  );

  const convertedHijri = useMemo(() => {
    const parsed = new Date(`${selectedDateStr}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return '';
    return formatHijriDate(parsed, language);
  }, [selectedDateStr, language]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <Button asChild variant="ghost" className="mb-8">
        <Link href="/">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {c.back}
        </Link>
      </Button>

      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-muted-foreground mt-3 text-lg max-w-2xl mx-auto">{c.subtitle}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Moon className="h-5 w-5 text-primary" />
              {c.todayHijri}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-2xl font-bold text-primary" suppressHydrationWarning>{todayHijri}</p>
            <p className="text-sm text-muted-foreground" suppressHydrationWarning>
              {c.todayGregorian}: {todayGreg}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CalendarIcon className="h-5 w-5 text-primary" />
              {c.converterTitle}
            </CardTitle>
            <CardDescription>{c.converterDesc}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              type="date"
              value={selectedDateStr}
              onChange={(e) => setSelectedDateStr(e.target.value)}
            />
            {convertedHijri && (
              <div className="p-3 rounded-lg bg-muted">
                <p className="text-xs text-muted-foreground">{c.convertedLabel}</p>
                <p className="text-lg font-semibold text-foreground">{convertedHijri}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-bold">{c.monthsTitle}</h2>
          <Button asChild variant="outline" size="sm">
            <Link href="/islamic-months">{c.moreMonthsLink}</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {hijriMonths.map((month) => (
            <Card key={month.num}>
              <CardHeader className="pb-2">
                <span className="text-xs font-semibold text-primary">#{month.num}</span>
                <CardTitle className="text-lg">{month.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {language === 'de' ? month.de : month.en}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <p className="text-xs text-muted-foreground text-center pt-4">{c.note}</p>
      </section>
    </div>
  );
}
