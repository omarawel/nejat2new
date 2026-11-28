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
    defaultCity: "Düsseldorf",
    viewAll: "Alle Zeiten ansehen",
    fajr: "Fajr",
    dhuhr: "Dhuhr",
    asr: "Asr",
    maghrib: "Maghrib",
    isha: "Isha",
  },
  en: {
    title: "Prayer Times",
    defaultCity: "Düsseldorf",
    viewAll: "View all times",
    fajr: "Fajr",
    dhuhr: "Dhuhr",
    asr: "Asr",
    maghrib: "Maghrib",
    isha: "Isha",
  },
};

const DEFAULT_COORDS = { lat: 51.2277, lon: 6.7735 };
const DEFAULT_TIMINGS: Record<string, string> = {
  Fajr: "06:07",
  Dhuhr: "12:21",
  Asr: "14:14",
  Maghrib: "16:31",
  Isha: "18:01",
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
        if (!res.ok) return;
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
              if (locRes.ok) {
                const locData = await locRes.json();
                setLocation(locData.city || locData.locality || c.defaultCity);
              } else {
                setLocation(c.defaultCity);
              }
            } catch {
              setLocation(c.defaultCity);
            }
          }
        }
      } catch {
        // Keep DEFAULT_TIMINGS on network errors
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
      <CardHeader className="px-4 sm:px-6 pb-4">
        <div className="flex justify-between items-center gap-2">
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl font-bold">
            <Clock className="h-5 w-5 text-primary flex-shrink-0" />
            {c.title}
          </CardTitle>
          <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full whitespace-nowrap">
            <MapPin className="h-3 w-3 flex-shrink-0" />
            <span>{location || c.defaultCity}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-3 sm:px-6">
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {relevantPrayers.map((name) => {
            const Icon = prayerIcons[name] || Sparkles;
            const time = timings[name];
            const key = prayerKeys[name];
            return (
              <div
                key={name}
                className="flex flex-col items-center justify-center px-1 py-2.5 sm:p-2.5 rounded-lg bg-card border border-border/50 hover:border-primary/30 transition-colors min-w-0"
              >
                <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-primary mb-1" />
                <span className="text-[9px] sm:text-[10px] uppercase font-bold text-muted-foreground mb-1 truncate max-w-full">
                  {c[key]}
                </span>
                <span className="text-xs sm:text-sm font-mono font-bold tabular-nums">{time}</span>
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
