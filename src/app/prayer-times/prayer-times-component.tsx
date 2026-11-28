
"use client"

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Sunrise, Sun, Sunset, Moon, Sparkles, ArrowLeft, LocateFixed, Loader2, Search, Bell } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useLanguage } from "@/components/language-provider";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useCallback } from "react";
import { format } from 'date-fns';
import { AdBanner } from "@/components/ad-banner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth } from "@/lib/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { savePrayerLocation } from "@/lib/prayer-notifications";


const content = {
    de: {
        title: "Gebetszeiten",
        description: "Präziser Zeitplan für deine täglichen Gebete.",
        backToFeatures: "Zurück zu den Funktionen",
        locationNeeded: "Standort benötigt",
        locationDescription: "Für genaue Gebetszeiten aktiviere bitte die Ortungsdienste in deinem Browser und lade die Seite neu.",
        todaysSchedule: "Heutiger Zeitplan",
        imsak: "Imsak",
        fajr: "Fajr",
        sunrise: "Sonnenaufgang",
        dhuhr: "Dhuhr",
        asr: "Asr",
        maghrib: "Maghrib",
        isha: "Isha",
        loading: "Gebetszeiten werden geladen...",
        error: "Fehler",
        errorDesc: "Gebetszeiten konnten nicht geladen werden. Bitte überprüfe deine Internetverbindung und Standortberechtigungen.",
        locationError: "Standort konnte nicht ermittelt werden. Bitte stelle sicher, dass die Berechtigungen erteilt sind und versuche es erneut oder gib deinen Standort manuell ein.",
        tryAgain: "Erneut versuchen",
        manualLocation: "Oder gib deinen Standort manuell ein:",
        cityPlaceholder: "z.B. London, UK",
        search: "Suchen",
        prayerAlertsTitle: "Gebetszeit-Erinnerungen",
        prayerAlertsDesc: "Aktiviere Push-Benachrichtigungen für alle 5 Gebete.",
        configureAlerts: "Einrichten",
    },
    en: {
        title: "Prayer Times",
        description: "Precise schedule for your daily prayers.",
        backToFeatures: "Back to Features",
        locationNeeded: "Location Needed",
        locationDescription: "For accurate prayer times, please enable location services in your browser and reload the page.",
        todaysSchedule: "Today's Schedule",
        imsak: "Imsak",
        fajr: "Fajr",
        sunrise: "Sunrise",
        dhuhr: "Dhuhr",
        asr: "Asr",
        maghrib: "Maghrib",
        isha: "Isha",
        loading: "Loading prayer times...",
        error: "Error",
        errorDesc: "Could not load prayer times. Please check your internet connection and location permissions.",
        locationError: "Could not retrieve location. Please ensure permissions are granted and try again, or enter your location manually.",
        tryAgain: "Try Again",
        manualLocation: "Or enter your location manually:",
        cityPlaceholder: "e.g. London, UK",
        search: "Search",
        prayerAlertsTitle: "Prayer Time Alerts",
        prayerAlertsDesc: "Enable push notifications for all 5 daily prayers.",
        configureAlerts: "Configure",
    }
}

interface PrayerTime {
    nameKey: string;
    name: string;
    time: string;
    icon: React.ElementType;
}

export function PrayerTimesComponent() {
    const { language } = useLanguage();
    const c = content[language];
    const [user] = useAuthState(auth);
    const [prayerTimes, setPrayerTimes] = useState<PrayerTime[]>([]);
    const [location, setLocation] = useState<{ city: string; country: string } | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [cityQuery, setCityQuery] = useState('');

    const saveUserLocation = useCallback(async (lat: number, lng: number, timezone: string, cityName = '', countryName = '') => {
        await savePrayerLocation(user?.uid, {
            latitude: lat,
            longitude: lng,
            timezone,
            city: cityName,
            country: countryName,
            method: 4,
        });
    }, [user]);

    const processPrayerData = useCallback((data: any) => {
        if (data.code === 200) {
            const times = data.data.timings;
            const prayerIcons = {
                Imsak: Sparkles, Fajr: Sunrise, Sunrise: Sunrise, Dhuhr: Sun,
                Asr: Sun, Maghrib: Sunset, Isha: Moon
            };
            const prayerNames: Record<string, string> = {
                Imsak: c.imsak, Fajr: c.fajr, Sunrise: c.sunrise, Dhuhr: c.dhuhr,
                Asr: c.asr, Maghrib: c.maghrib, Isha: c.isha
            };
            const formattedTimes: PrayerTime[] = Object.keys(prayerIcons)
                .map(key => ({
                    nameKey: key, name: prayerNames[key], time: times[key],
                    icon: prayerIcons[key as keyof typeof prayerIcons]
                }));
            setPrayerTimes(formattedTimes);
        } else {
            setError(c.errorDesc);
        }
    }, [c]);

    const fetchByCoordinates = useCallback((latitude: number, longitude: number) => {
        setLoading(true);
        setError(null);
        const date = new Date();
        const url = `https://api.aladhan.com/v1/timings/${date.getTime()/1000}?latitude=${latitude}&longitude=${longitude}&method=4`;
        
        fetch(url)
            .then(response => response.json())
            .then(data => {
                processPrayerData(data);
                if(data.code === 200) {
                    const tz = data.data.meta.timezone;
                    fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=${language}`)
                        .then(res => res.json())
                        .then(locationData => {
                            const cityName = locationData.city || '';
                            const countryName = locationData.countryName || '';
                            setLocation({ city: cityName, country: countryName });
                            saveUserLocation(latitude, longitude, tz, cityName, countryName);
                        })
                        .catch(() => {
                            saveUserLocation(latitude, longitude, tz);
                        });
                }
            })
            .catch(() => setError(c.errorDesc))
            .finally(() => setLoading(false));

    }, [c, language, processPrayerData, saveUserLocation]);

     const fetchByCity = useCallback(() => {
        if (!cityQuery.trim()) return;
        setLoading(true);
        setError(null);
        const [city, country] = cityQuery.split(',').map(s => s.trim());
        const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country || '')}&method=4`;

        fetch(url)
            .then(response => response.json())
            .then(data => {
                processPrayerData(data);
                if(data.code === 200) {
                    setLocation({ city, country: country || '' });
                    if (data.data?.meta) {
                        saveUserLocation(
                            Number(data.data.meta.latitude) || 51.2277,
                            Number(data.data.meta.longitude) || 6.7735,
                            data.data.meta.timezone || 'Europe/Berlin',
                            city,
                            country || ''
                        );
                    }
                }
            })
            .catch(() => setError(c.errorDesc))
            .finally(() => setLoading(false));
    }, [cityQuery, c, processPrayerData, saveUserLocation]);

    const getLocation = useCallback(() => {
        setLoading(true);
        setError(null);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    fetchByCoordinates(position.coords.latitude, position.coords.longitude);
                },
                (err) => {
                    console.error(err);
                    setError(c.locationError);
                    setLoading(false);
                }
            );
        } else {
            setError(c.locationDescription);
            setLoading(false);
        }
    }, [fetchByCoordinates, c.locationError, c.locationDescription]);

    useEffect(() => {
        getLocation();
    }, [getLocation]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-md">
        <Button asChild variant="ghost" className="mb-8">
            <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {c.backToFeatures}
            </Link>
        </Button>
      <header className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-muted-foreground mt-2">{c.description}</p>
      </header>
      
      <div className="space-y-8">
        {loading ? (
             <Card>
                <CardHeader>
                    <CardTitle>{c.todaysSchedule}</CardTitle>
                    <CardDescription>{c.loading}</CardDescription>
                </CardHeader>
                <CardContent className="flex justify-center items-center h-48">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                </CardContent>
            </Card>
        ) : error ? (
            <Alert variant="destructive">
                <LocateFixed className="h-4 w-4" />
                <AlertTitle>{c.error}</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
                 <Button variant="secondary" className="mt-4" onClick={getLocation}>{c.tryAgain}</Button>
                  <div className="mt-4 pt-4 border-t border-destructive/20">
                    <Label htmlFor="city-search" className="text-sm">{c.manualLocation}</Label>
                    <div className="flex gap-2 mt-2">
                        <Input 
                            id="city-search" 
                            placeholder={c.cityPlaceholder}
                            value={cityQuery}
                            onChange={e => setCityQuery(e.target.value)}
                        />
                        <Button variant="secondary" onClick={fetchByCity}><Search className="h-4 w-4"/></Button>
                    </div>
                </div>
            </Alert>
        ) : (
            <Card>
                <CardHeader>
                    <CardTitle>{c.todaysSchedule}</CardTitle>
                    <CardDescription>
                        {location ? `${location.city}, ${location.country}` : `(${format(new Date(), "PPP")})`}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ul className="divide-y divide-border">
                        {prayerTimes.map((prayer) => (
                            <li key={prayer.nameKey} className="flex items-center justify-between py-4">
                                <div className="flex items-center gap-4">
                                <prayer.icon className="h-6 w-6 text-primary" />
                                <span className="text-lg font-medium">{prayer.name}</span>
                                </div>
                                <span className="text-lg font-mono text-muted-foreground">{prayer.time}</span>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>
        )}
        <Card className="border-border">
            <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Bell className="h-5 w-5 text-primary shrink-0" />
                    <div>
                        <p className="text-sm font-semibold">{c.prayerAlertsTitle}</p>
                        <p className="text-xs text-muted-foreground">{c.prayerAlertsDesc}</p>
                    </div>
                </div>
                <Button asChild size="sm" variant="outline" className="shrink-0 whitespace-nowrap">
                    <Link href="/azan">{c.configureAlerts}</Link>
                </Button>
            </CardContent>
        </Card>
        <AdBanner slotId="prayer-times-bottom" />
      </div>
    </div>
  );
}
