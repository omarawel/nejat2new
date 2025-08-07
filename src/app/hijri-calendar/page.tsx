
"use client"

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarIcon, ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { Calendar as ShadCalendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';

import DateObject from "react-date-object";
import Gregorian from "react-date-object/calendars/gregorian"
import Islamic from "react-date-object/calendars/islamic"
import Arabic from "react-date-object/locales/ar"
import German from "react-date-object/locales/de"
import English from "react-date-object/locales/en"


const content = {
    de: {
        pageTitle: "Hijri-Kalender & Konverter",
        pageDescription: "Konvertiere Daten zwischen dem gregorianischen und dem islamischen Kalender.",
        backToFeatures: "Zurück zu den Funktionen",
        gregorianToHijri: "Gregorianisch zu Hijri",
        selectDate: "Datum auswählen",
        hijriDate: "Hijri-Datum",
        gregorianDate: "Gregorianisches Datum",
        fullDate: "Vollständiges Datum"
    },
    en: {
        pageTitle: "Hijri Calendar & Converter",
        pageDescription: "Convert dates between the Gregorian and Islamic calendars.",
        backToFeatures: "Back to Features",
        gregorianToHijri: "Gregorian to Hijri",
        selectDate: "Select a Date",
        hijriDate: "Hijri Date",
        gregorianDate: "Gregorian Date",
        fullDate: "Full Date"
    }
}

export default function HijriCalendarPage() {
    const { language } = useLanguage();
    const c = content[language] || content.de;

    const [selectedDate, setSelectedDate] = useState<Date>(new Date());

    const hijriDate = useMemo(() => {
        if (!selectedDate) return null;
        const locales: { [key: string]: any } = {
          de: German,
          en: English,
          ar: Arabic
        };
        const currentLocale = locales[language] || English;
        return new DateObject({ date: selectedDate, calendar: new Gregorian(), locale: currentLocale }).convert(new Islamic());
    }, [selectedDate, language]);


    const handleDateSelect = (date: Date | undefined) => {
        if (date) {
            setSelectedDate(date);
        }
    }

    const changeMonth = (amount: number) => {
        const newDate = new Date(selectedDate);
        newDate.setMonth(newDate.getMonth() + amount);
        setSelectedDate(newDate);
    }
    
    return (
        <div className="container mx-auto px-4 py-8">
            <Button asChild variant="ghost" className="mb-8">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {c.backToFeatures}
                </Link>
            </Button>
            <header className="text-center mb-12">
                <h1 className="text-4xl font-bold tracking-tight text-primary flex items-center justify-center gap-3">
                    <CalendarIcon className="h-10 w-10" />
                    {c.pageTitle}
                </h1>
                <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">{c.pageDescription}</p>
            </header>

            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle>{c.gregorianToHijri}</CardTitle>
                        <CardDescription>{c.selectDate}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-center">
                        <ShadCalendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={handleDateSelect}
                            className="rounded-md border"
                        />
                    </CardContent>
                </Card>
                <Card className="bg-muted/30">
                     <CardHeader>
                        <div className="flex justify-between items-center">
                             <CardTitle>{hijriDate ? hijriDate.format("MMMM YYYY") : '...'}</CardTitle>
                             <div className="flex gap-2">
                                <Button variant="outline" size="icon" onClick={() => changeMonth(-1)}><ArrowLeft className="h-4 w-4"/></Button>
                                <Button variant="outline" size="icon" onClick={() => changeMonth(1)}><ArrowRight className="h-4 w-4"/></Button>
                            </div>
                        </div>
                    </CardHeader>
                     <CardContent className="text-center">
                        <p className="text-8xl font-bold text-primary">{hijriDate ? hijriDate.day : '...'}</p>
                        <p className="text-xl text-muted-foreground">{hijriDate ? hijriDate.format("dddd") : '...'}</p>
                        <div className="mt-8 space-y-2 text-left">
                            <div>
                                <h3 className="font-semibold">{c.hijriDate}</h3>
                                <p className="text-muted-foreground">{hijriDate ? hijriDate.format() : '...'}</p>
                            </div>
                             <div>
                                <h3 className="font-semibold">{c.gregorianDate}</h3>
                                <p className="text-muted-foreground">{selectedDate ? format(selectedDate, 'PPP', { locale: language === 'de' ? de : enUS}) : '...'}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
