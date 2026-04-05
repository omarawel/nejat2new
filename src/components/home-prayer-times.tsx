
"use client"

import { useEffect, useState, useCallback } from "react";
import { useLanguage } from "./language-provider";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Loader2, MapPin, Clock, Sunrise, Sun, Sunset, Moon, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import Link from "next/link";

const content = {
  de: {
    title: "Gebetszeiten",
    loading: "Wird geladen...",
    viewAll: "Alle Zeiten ansehen",
    fajr: "Fajr",
    dhuhr: "Dhuhr",
    asr: "Asr",
    maghrib: "Maghrib",
    isha: "Isha"
  },
  en: {
    title: "Prayer Times",
    loading: "Loading...",
    viewAll: "View all times",
    fajr: "Fajr",
    dhuhr: "Dhuhr",
    asr: "Asr",
    maghrib: "Maghrib",
    isha: "Isha"
  }
};

const prayerIcons: Record<string, any> = {
  Fajr: Sunrise,
  Dhuhr: Sun,
  Asr: Sun,
  Maghrib: Sunset,
  Isha: Moon
};

const prayerKeys: Record<string, string> = {
    Fajr: "fajr",
    Dhuhr: "dhuhr",
    Asr: "asr",
    Maghrib: "maghrib",
    Isha: "isha"
};

export function HomePrayerTimes() {
  const { language } = useLanguage();
  const c = content[language as keyof typeof content] || content.de;
  const [timings, setTimings] = useState<Record<string, string> | null>(null);
  const [location, setLocation] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchTimings = useCallback(async (lat: number, lon: number) => {
    try {
      const res = await fetch(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=4`);
      const data = await res.json();
      if (data.code === 200) {
        setTimings(data.data.timings);
        // Get city name
        const locRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${language}`);
        const locData = await locRes.json();
        setLocation(locData.city || locData.locality || "Standort ermittelt");
      }
    } catch (e) {
      console.error("Prayer times fetch error:", e);
    } finally {
      setLoading(false);
    }
  }, [language]);

  useEffect(() => {
    if (typeof window !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchTimings(pos.coords.latitude, pos.coords.longitude),
        () => setLoading(false)
      );
    } else {
      setLoading(false);
    }
  }, [fetchTimings]);

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!timings) return null;

  const relevantPrayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

  return (
    <Card className="w-full bg-gradient-to-br from-primary/5 to-background border-primary/20 shadow-lg overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2 text-xl font-bold">
            <Clock className="h-5 w-5 text-primary" />
            {c.title}
          </CardTitle>
          {location && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
              <MapPin className="h-3 w-3" />
              {location}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-5 gap-2">
          {relevantPrayers.map((name) => {
            const Icon = prayerIcons[name] || Sparkles;
            const time = timings[name];
            const key = prayerKeys[name] as keyof typeof c;
            return (
              <div key={name} className="flex flex-col items-center p-2 rounded-lg bg-card border border-border/50 hover:border-primary/30 transition-colors">
                <Icon className="h-5 w-5 text-primary mb-1" />
                <span className="text-[10px] uppercase font-bold text-muted-foreground mb-1">{c[key]}</span>
                <span className="text-sm font-mono font-bold">{time}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-6 flex justify-center">
          <Button variant="outline" size="sm" asChild className="rounded-full px-6">
            <Link href="/prayer-times">{c.viewAll}</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
