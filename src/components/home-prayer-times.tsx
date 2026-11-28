"use client"

import { useEffect, useState, useCallback } from "react";
import { useLanguage } from "./language-provider";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { MapPin, Clock, Sunrise, Sun, Sunset, Moon, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import Link from "next/link";

const content = {
  de: {
    title: "Gebetszeiten",
    defaultCity: "Düsseldorf (Beispiel)",
    viewAll: "Alle Zeiten & Standort wählen",
    fajr: "Fajr",
    dhuhr: "Dhuhr",
    asr: "Asr",
    maghrib: "Maghrib",
    isha: "Isha",
  },
  en: {
    title: "Prayer Times",
    defaultCity: "Düsseldorf (Default)",
    viewAll: "View all times & select city",
    fajr: "Fajr",
    dhuhr: "Dhuhr",
    asr: "Asr",
    maghrib: "Maghrib",
    isha: "Isha",
  },
};

const DEFAULT_COORDS = { lat: 51.2277, lon: 6.7735 };
const DEFAULT_TIMINGS: Record<string, string> = {
  Fajr: "05:30",
  Dhuhr: "12:35",
  Asr: "15:15",
  Maghrib: "17:45",
  Isha: "19:20",
};

const prayerIcons: Record<string, typeof Sun> = {
  Fajr: Sunrise,
  Dhuhr: Sun,
  Asr: Sun,
  Maghrib: Sunset,
  Isha: Moon,
};

const prayerKeys: Record<string, keyof typeof content.de> = {
  Fajr: "fajr",
  Dhuhr: "dhuhr",
  Asr: "asr",
  Maghrib: "maghrib",
  Isha: "isha",
};

export function HomePrayerTimes() {
  const { language } = useLanguage();
  const c = content[language as keyof typeof content] || content.de;
  const [timings, setTimings] = useState<Record<string, string>>(DEFAULT_TIMINGS);
  const [location, setLocation] = useState<string | null>(null);

  const fetchTimings = useCallback(
    async (lat: number, lon: number, isFallback = false) => {
      try {
        const res = await fetch(
          `https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=4`
        );
        const data = await res.json();
        if (data.code === 200 && data.data?.timings) {
          setTimings(data.data.timings);
          if (isFallback) {
            setLocation(c.defaultCity);
          } else {
            try {
              const locRes = await fetch(
                `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${language}`
              );
              const locData = await locRes.json();
              setLocation(locData.city || locData.locality || c.defaultCity);
            } catch {
              setLocation(c.defaultCity);
            }
          }
        }
      } catch (e) {
        console.error("Prayer times fetch error:", e);
      }
    },
    [language, c.defaultCity]
  );

  useEffect(() => {
    if (typeof window !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchTimings(pos.coords.latitude, pos.coords.longitude, false),
        () => fetchTimings(DEFAULT_COORDS.lat, DEFAULT_COORDS.lon, true),
        { timeout: 5000 }
      );
    } else {
      fetchTimings(DEFAULT_COORDS.lat, DEFAULT_COORDS.lon, true);
    }
  }, [fetchTimings]);

  const relevantPrayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

  return (
    <Card className="w-full bg-gradient-to-br from-primary/5 to-background border-primary/20 shadow-lg overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-center gap-2">
          <CardTitle className="flex items-center gap-2 text-xl font-bold">
            <Clock className="h-5 w-5 text-primary" />
            {c.title}
          </CardTitle>
          <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
            <MapPin className="h-3 w-3" />
            <span>{location || c.defaultCity}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {relevantPrayers.map((name) => {
            const Icon = prayerIcons[name] || Sparkles;
            const time = timings[name];
            const key = prayerKeys[name];
            return (
              <div
                key={name}
                className="flex flex-col items-center p-2 rounded-lg bg-card border border-border/50 hover:border-primary/30 transition-colors"
              >
                <Icon className="h-5 w-5 text-primary mb-1" />
                <span className="text-[10px] uppercase font-bold text-muted-foreground mb-1">
                  {c[key]}
                </span>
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
