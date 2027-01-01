"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { de as deLocale, enUS } from "date-fns/locale";
import {
  Sunrise,
  Sun,
  Sunset,
  Moon,
  Sparkles,
  LocateFixed,
  Loader2,
  Search,
  Bell,
  Clock,
} from "lucide-react";
import { useAuthState } from "react-firebase-hooks/auth";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import { auth } from "@/lib/firebase";
import {
  DEFAULT_LOCATION_SETTINGS,
  getNextPrayerInfo,
  savePrayerLocation,
  subscribeToPrayerLocation,
  type DailyPrayerTimings,
  type PrayerLocationSettings,
} from "@/lib/prayer-notifications";
import { cn } from "@/lib/utils";

const CALCULATION_METHODS = [
  { id: 3, de: "Muslim World League (MWL)", en: "Muslim World League (MWL)" },
  { id: 13, de: "Diyanet / Türkei (DITIB)", en: "Diyanet / Turkey (DITIB)" },
  { id: 2, de: "ISNA (Nordamerika)", en: "ISNA (North America)" },
  { id: 4, de: "Umm al-Qura (Mekka)", en: "Umm al-Qura (Makkah)" },
  { id: 5, de: "Ägyptische Behörde", en: "Egyptian General Authority" },
  { id: 1, de: "Universität Karatschi", en: "University of Karachi" },
] as const;

const content = {
  de: {
    title: "Gebetszeiten",
    description: "Präziser Zeitplan für deine täglichen Gebete.",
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
    errorDesc:
      "Gebetszeiten konnten nicht geladen werden. Bitte prüfe deine Internetverbindung oder suche eine andere Stadt.",
    tryAgain: "Erneut versuchen",
    cityPlaceholder: "Stadt ändern (z. B. Berlin, DE)",
    search: "Suchen",
    detectGps: "GPS",
    methodLabel: "Berechnungsmethode",
    nextPrayer: "Nächstes Gebet",
    inTime: "in",
    nextBadge: "Als Nächstes",
    prayerAlertsTitle: "Gebetszeit-Erinnerungen",
    prayerAlertsDesc: "Aktiviere Push-Benachrichtigungen für alle 5 Gebete.",
    configureAlerts: "Einrichten",
    cityNotFound: "Stadt nicht gefunden (z. B. 'Köln, Germany').",
    gpsUnavailable: "GPS konnte nicht ermittelt werden. Nutze die Stadtsuche.",
  },
  en: {
    title: "Prayer Times",
    description: "Precise schedule for your daily prayers.",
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
    errorDesc:
      "Could not load prayer times. Please check your internet connection or search for another city.",
    tryAgain: "Try Again",
    cityPlaceholder: "Change city (e.g. London, UK)",
    search: "Search",
    detectGps: "GPS",
    methodLabel: "Calculation Method",
    nextPrayer: "Next Prayer",
    inTime: "in",
    nextBadge: "Next",
    prayerAlertsTitle: "Prayer Time Alerts",
    prayerAlertsDesc: "Enable push notifications for all 5 daily prayers.",
    configureAlerts: "Configure",
    cityNotFound: "City not found (try 'London, UK').",
    gpsUnavailable: "Could not detect GPS location. Try searching your city.",
  },
};

interface PrayerTimeRow {
  nameKey: string;
  name: string;
  time: string;
  icon: React.ElementType;
}

function cleanTimeStr(value: string | undefined): string {
  if (!value) return "--:--";
  return value.replace(/\s*\([^)]*\)$/, "").trim();
}

function formatCountdown(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export function PrayerTimesComponent() {
  const { language } = useLanguage();
  const langKey = language === "en" ? "en" : "de";
  const c = content[langKey];
  const dateLocale = langKey === "de" ? deLocale : enUS;
  const [user] = useAuthState(auth);

  const [savedLocation, setSavedLocation] = useState<PrayerLocationSettings>(
    DEFAULT_LOCATION_SETTINGS
  );
  const [rawTimings, setRawTimings] = useState<Record<string, string> | null>(null);
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [cityQuery, setCityQuery] = useState("");
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  // Subscribe to persisted location & calculation method without overwriting it
  useEffect(() => {
    const unsub = subscribeToPrayerLocation(user?.uid, (loc) => {
      setSavedLocation(loc);
    });
    const timer = setInterval(() => setNowTick(Date.now()), 30000);
    return () => {
      unsub();
      clearInterval(timer);
    };
  }, [user?.uid]);

  const fetchTimingsForLocation = useCallback(
    async (loc: PrayerLocationSettings) => {
      setLoading(true);
      setError(null);
      try {
        const timestamp = Math.floor(Date.now() / 1000);
        const method = loc.method || 3;
        const url = `https://api.aladhan.com/v1/timings/${timestamp}?latitude=${loc.latitude}&longitude=${loc.longitude}&method=${method}`;
        const response = await fetch(url);
        const data = await response.json();
        if (data?.code === 200 && data?.data?.timings) {
          setRawTimings(data.data.timings);
        } else {
          setError(c.errorDesc);
        }
      } catch {
        setError(c.errorDesc);
      } finally {
        setLoading(false);
      }
    },
    [c.errorDesc]
  );

  useEffect(() => {
    void fetchTimingsForLocation(savedLocation);
  }, [savedLocation, fetchTimingsForLocation]);

  const handleMethodChange = async (value: string) => {
    const methodNum = Number(value);
    if (!Number.isFinite(methodNum)) return;
    const updated = await savePrayerLocation(user?.uid, {
      ...savedLocation,
      method: methodNum,
    });
    setSavedLocation(updated);
  };

  const handleDetectGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setNotice(c.gpsUnavailable);
      return;
    }
    setLocating(true);
    setNotice(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          let city = savedLocation.city;
          let country = savedLocation.country;
          const timezone =
            Intl.DateTimeFormat().resolvedOptions().timeZone || savedLocation.timezone;

          try {
            const locRes = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${langKey}`
            );
            if (locRes.ok) {
              const locationData = await locRes.json();
              city = locationData.city || locationData.locality || city;
              country = locationData.countryName || country;
            }
          } catch {
            // keep previous label
          }

          const updated = await savePrayerLocation(user?.uid, {
            latitude: lat,
            longitude: lon,
            timezone,
            city,
            country,
            method: savedLocation.method || 3,
          });
          setSavedLocation(updated);
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setNotice(c.gpsUnavailable);
      },
      { timeout: 6000 }
    );
  };

  const handleCitySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityQuery.trim()) return;
    setLocating(true);
    setNotice(null);
    setError(null);
    try {
      const [city, country] = cityQuery.split(",").map((s) => s.trim());
      const method = savedLocation.method || 3;
      const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country || "")}&method=${method}`;
      const response = await fetch(url);
      const data = await response.json();
      if (data?.code === 200 && data?.data?.meta && data?.data?.timings) {
        const meta = data.data.meta;
        const updated = await savePrayerLocation(user?.uid, {
          latitude: Number(meta.latitude) || savedLocation.latitude,
          longitude: Number(meta.longitude) || savedLocation.longitude,
          timezone: meta.timezone || savedLocation.timezone,
          city,
          country: country || "",
          method,
        });
        setRawTimings(data.data.timings);
        setSavedLocation(updated);
        setCityQuery("");
      } else {
        setNotice(c.cityNotFound);
      }
    } catch {
      setNotice(c.cityNotFound);
    } finally {
      setLocating(false);
    }
  };

  const prayerRows: PrayerTimeRow[] = useMemo(() => {
    if (!rawTimings) return [];
    const prayerIcons: Record<string, React.ElementType> = {
      Imsak: Sparkles,
      Fajr: Sunrise,
      Sunrise: Sunrise,
      Dhuhr: Sun,
      Asr: Sun,
      Maghrib: Sunset,
      Isha: Moon,
    };
    const prayerNames: Record<string, string> = {
      Imsak: c.imsak,
      Fajr: c.fajr,
      Sunrise: c.sunrise,
      Dhuhr: c.dhuhr,
      Asr: c.asr,
      Maghrib: c.maghrib,
      Isha: c.isha,
    };
    return Object.keys(prayerIcons).map((key) => ({
      nameKey: key,
      name: prayerNames[key],
      time: cleanTimeStr(rawTimings[key]),
      icon: prayerIcons[key],
    }));
  }, [rawTimings, c]);

  const fiveDailyTimings: DailyPrayerTimings | null = useMemo(() => {
    if (!rawTimings) return null;
    return {
      Fajr: cleanTimeStr(rawTimings.Fajr),
      Dhuhr: cleanTimeStr(rawTimings.Dhuhr),
      Asr: cleanTimeStr(rawTimings.Asr),
      Maghrib: cleanTimeStr(rawTimings.Maghrib),
      Isha: cleanTimeStr(rawTimings.Isha),
    };
  }, [rawTimings]);

  const nextPrayer = useMemo(
    () => getNextPrayerInfo(fiveDailyTimings, new Date(nowTick)),
    [fiveDailyTimings, nowTick]
  );

  const locationLabel = savedLocation.country
    ? `${savedLocation.city}, ${savedLocation.country}`
    : savedLocation.city;

  const formattedDate = format(new Date(nowTick), "PPP", { locale: dateLocale });

  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 max-w-lg">
      <header className="text-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-muted-foreground mt-1.5">{c.description}</p>
      </header>

      <div className="space-y-5">
        {/* Always-accessible City, GPS & Calculation Method Controls */}
        <Card>
          <CardContent className="p-4 space-y-3">
            <form onSubmit={handleCitySearch} className="flex gap-2">
              <Input
                id="prayer-city-search"
                placeholder={c.cityPlaceholder}
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                aria-label={c.cityPlaceholder}
              />
              <Button
                type="submit"
                variant="secondary"
                disabled={locating || !cityQuery.trim()}
                aria-label={c.search}
              >
                {locating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleDetectGps}
                disabled={locating}
                className="shrink-0 gap-1.5"
              >
                <LocateFixed className="h-4 w-4" />
                <span>{c.detectGps}</span>
              </Button>
            </form>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
              <Label htmlFor="calc-method" className="text-xs text-muted-foreground shrink-0">
                {c.methodLabel}
              </Label>
              <Select
                value={String(savedLocation.method || 3)}
                onValueChange={handleMethodChange}
              >
                <SelectTrigger id="calc-method" className="sm:w-64 h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CALCULATION_METHODS.map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>
                      {m[langKey]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {notice && <p className="text-xs text-amber-700 dark:text-amber-300">{notice}</p>}
          </CardContent>
        </Card>

        {/* Next Prayer Highlight Banner */}
        {nextPrayer && !loading && !error && (
          <div className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Clock className="h-5 w-5 text-primary shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">{c.nextPrayer}</p>
                <p className="text-base font-bold text-foreground">
                  {nextPrayer.prayer} ·{" "}
                  <span className="font-mono text-primary">{nextPrayer.time}</span>
                </p>
              </div>
            </div>
            <Badge variant="secondary" className="font-mono tabular-nums text-xs">
              {c.inTime} {formatCountdown(nextPrayer.minutesRemaining)}
            </Badge>
          </div>
        )}

        {/* Schedule Card */}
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
            <Button
              variant="secondary"
              className="mt-4"
              onClick={() => void fetchTimingsForLocation(savedLocation)}
            >
              {c.tryAgain}
            </Button>
          </Alert>
        ) : (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>{c.todaysSchedule}</CardTitle>
              <CardDescription>
                {locationLabel} · {formattedDate}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border">
                {prayerRows.map((prayer) => {
                  const isNext = nextPrayer?.prayer === prayer.nameKey;
                  return (
                    <li
                      key={prayer.nameKey}
                      className={cn(
                        "flex items-center justify-between py-3.5 px-2 -mx-2 rounded-lg transition-colors",
                        isNext && "bg-primary/10"
                      )}
                    >
                      <div className="flex items-center gap-3.5">
                        <prayer.icon className="h-5 w-5 text-primary" />
                        <span className="text-base font-medium">{prayer.name}</span>
                        {isNext && (
                          <Badge variant="default" className="text-[11px] px-1.5 py-0">
                            {c.nextBadge}
                          </Badge>
                        )}
                      </div>
                      <span
                        className={cn(
                          "text-base font-mono tabular-nums",
                          isNext ? "font-bold text-primary" : "text-muted-foreground"
                        )}
                      >
                        {prayer.time}
                      </span>
                    </li>
                  );
                })}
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
      </div>
    </div>
  );
}
