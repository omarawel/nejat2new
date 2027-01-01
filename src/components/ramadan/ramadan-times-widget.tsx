"use client";

import React, { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useLanguage } from "@/components/language-provider";
import {
  RAMADAN_COUNTRIES,
  CALCULATION_METHODS,
  COMMON_TIMEZONES,
  fetchRamadanTimesBundle,
  computeRamadanCountdown,
  formatZonedClockHMS,
  formatDurationHM,
  getTimeZoneOffsetLabel,
  getZonedDateParts,
  formatDDMMYYYY,
  type RamadanBundle,
} from "@/lib/ramadan-times";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import {
  MapPin,
  Clock,
  Globe,
  Moon,
  Sun,
  Sunrise,
  Sunset,
  Loader2,
  RefreshCw,
  Navigation,
  Search,
  CalendarDays,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "nejat_ramadan_location_v1";

interface SavedLocationPref {
  countryCode: string;
  cityName: string;
  customCity?: string;
  lat?: number;
  lng?: number;
  isGps?: boolean;
  method: number;
  school: 0 | 1;
  timeZoneMode: "auto" | string;
}

const copy = {
  de: {
    sectionTitle: "Ramadan-Zeiten (Iftar, Suhur & Gebetszeiten)",
    sectionSubtitle:
      "Sekundengenaue astronomische Zeiten nach Land, Stadt und Zeitzone — live berechnet für Suhur, Imsak, Iftar und alle täglichen Zeiten.",
    country: "Land",
    city: "Stadt",
    customCityOption: "Andere Stadt eingeben...",
    customCityPlaceholder: "Stadtname eingeben (z. B. Aachen, Konya, Mekka)...",
    applyCity: "Laden",
    timezone: "Zeitzone",
    timezoneAuto: "Automatisch (Stadt-Zeitzone)",
    method: "Berechnungsmethode",
    school: "Asr-Rechtsschule",
    schoolStandard: "Standard (Schafi'i, Maliki, Hanbali)",
    schoolHanafi: "Hanafi",
    useGps: "Mein Standort",
    gpsLocating: "Orte...",
    gpsUnsupported: "Standortbestimmung wird von diesem Browser nicht unterstützt.",
    gpsDenied: "Standortzugriff wurde verweigert. Bitte Land und Stadt manuell auswählen.",
    gpsLabel: "Aktueller GPS-Standort",
    localTime: "Ortszeit",
    countdownUntilIftar: "Zeit bis Iftar (Maghrib)",
    countdownUntilSuhur: "Zeit bis Suhur-Ende (Fajr)",
    countdownUntilTomorrowSuhur: "Zeit bis morgiges Suhur-Ende (Fajr)",
    fastingActive: "Fastenzeit aktiv",
    suhurActive: "Suhur-Zeit aktiv",
    iftarDone: "Iftar erreicht · Morgen-Fajr aktiv",
    fastingDuration: "Fastendauer",
    imsakLabel: "Imsak",
    imsakDesc: "Empfohlenes Ende der Mahlzeit (10 Min. vor Fajr)",
    suhurEndLabel: "Suhur-Ende (Fajr)",
    suhurEndDesc: "Beginn des Fastens & Morgengebet",
    iftarLabel: "Iftar (Maghrib)",
    iftarDesc: "Fastenbrechen bei Sonnenuntergang",
    otherTimesTitle: "Alle weiteren Gebets- & Nachtzeiten",
    sunrise: "Sonnenaufgang (Shuruq)",
    dhuhr: "Dhuhr (Mittag)",
    asr: "Asr (Nachmittag)",
    isha: "Isha (Nacht)",
    midnight: "Islamische Mitternacht",
    lastthird: "Letztes Nachtdrittel (Tahajjud)",
    tomorrowPreview: "Morgen",
    tomorrowFajr: "Suhur-Ende (Fajr)",
    tomorrowImsak: "Imsak",
    tomorrowMaghrib: "Iftar (Maghrib)",
    calendarTitle: (year: number) => `30-Tage Ramadan-Kalender (${year} n. H.)`,
    calendarSubtitle:
      "Alle 30 Tage mit echten astronomischen Zeiten für den ausgewählten Standort.",
    colDay: "Tag",
    colDate: "Datum",
    colImsak: "Imsak",
    colFajr: "Suhur / Fajr",
    colSunrise: "Shuruq",
    colDhuhr: "Dhuhr",
    colAsr: "Asr",
    colIftar: "Iftar / Maghrib",
    colIsha: "Isha",
    colDuration: "Dauer",
    todayTag: "Heute",
    loading: "Lade echte astronomische Ramadan-Zeiten...",
    errorTitle: "Zeiten konnten nicht geladen werden",
    retry: "Erneut versuchen",
    sourceNote:
      "Berechnet über astronomische Koordinaten & offizielle IANA-Zeitzonen (AlAdhan API) inklusive Sommer-/Winterzeit und täglicher Fajr-Verschiebung.",
  },
  en: {
    sectionTitle: "Ramadan Times (Iftar, Suhur & Prayer Times)",
    sectionSubtitle:
      "Second-accurate astronomical timings by country, city, and timezone — computed live for Suhur, Imsak, Iftar, and all daily times.",
    country: "Country",
    city: "City",
    customCityOption: "Enter another city...",
    customCityPlaceholder: "Enter city name (e.g. Aachen, Konya, Makkah)...",
    applyCity: "Load",
    timezone: "Timezone",
    timezoneAuto: "Automatic (City Timezone)",
    method: "Calculation Method",
    school: "Asr Juristic School",
    schoolStandard: "Standard (Shafi'i, Maliki, Hanbali)",
    schoolHanafi: "Hanafi",
    useGps: "My Location",
    gpsLocating: "Locating...",
    gpsUnsupported: "Geolocation is not supported by this browser.",
    gpsDenied: "Location access was denied. Please select country and city manually.",
    gpsLabel: "Current GPS Location",
    localTime: "Local Time",
    countdownUntilIftar: "Time until Iftar (Maghrib)",
    countdownUntilSuhur: "Time until Suhur Ends (Fajr)",
    countdownUntilTomorrowSuhur: "Time until Tomorrow's Suhur Ends (Fajr)",
    fastingActive: "Fasting Window Active",
    suhurActive: "Suhur Window Active",
    iftarDone: "Iftar Reached · Next Fajr Active",
    fastingDuration: "Fasting Duration",
    imsakLabel: "Imsak",
    imsakDesc: "Recommended stop eating (10 min before Fajr)",
    suhurEndLabel: "Suhur Ends (Fajr)",
    suhurEndDesc: "Fast begins & Fajr prayer time",
    iftarLabel: "Iftar (Maghrib)",
    iftarDesc: "Break fast at sunset",
    otherTimesTitle: "All Other Prayer & Night Times",
    sunrise: "Sunrise (Shuruq)",
    dhuhr: "Dhuhr (Noon)",
    asr: "Asr (Afternoon)",
    isha: "Isha (Night)",
    midnight: "Islamic Midnight",
    lastthird: "Last Third of Night (Tahajjud)",
    tomorrowPreview: "Tomorrow",
    tomorrowFajr: "Suhur Ends (Fajr)",
    tomorrowImsak: "Imsak",
    tomorrowMaghrib: "Iftar (Maghrib)",
    calendarTitle: (year: number) => `30-Day Ramadan Timetable (${year} AH)`,
    calendarSubtitle:
      "All 30 days with real astronomical timings for the selected location.",
    colDay: "Day",
    colDate: "Date",
    colImsak: "Imsak",
    colFajr: "Suhur / Fajr",
    colSunrise: "Shuruq",
    colDhuhr: "Dhuhr",
    colAsr: "Asr",
    colIftar: "Iftar / Maghrib",
    colIsha: "Isha",
    colDuration: "Duration",
    todayTag: "Today",
    loading: "Loading authentic astronomical Ramadan times...",
    errorTitle: "Could not load Ramadan times",
    retry: "Retry",
    sourceNote:
      "Computed from astronomical coordinates & authoritative IANA timezones (AlAdhan API), accounting for DST transitions and daily Fajr shifts.",
  },
};

export function RamadanTimesWidget() {
  const { language } = useLanguage();
  const langKey = language === "en" ? "en" : "de";
  const c = copy[langKey];

  const [countryCode, setCountryCode] = useState<string>("DE");
  const [cityName, setCityName] = useState<string>("Berlin");
  const [isCustomCityMode, setIsCustomCityMode] = useState<boolean>(false);
  const [customCityInput, setCustomCityInput] = useState<string>("");
  const [appliedCustomCity, setAppliedCustomCity] = useState<string>("");
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  const [method, setMethod] = useState<number>(13);
  const [school, setSchool] = useState<0 | 1>(0);
  const [timeZoneMode, setTimeZoneMode] = useState<"auto" | string>("auto");

  const [hydrated, setHydrated] = useState<boolean>(false);
  const [bundle, setBundle] = useState<RamadanBundle | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());
  const [refreshTick, setRefreshTick] = useState<number>(0);

  const lastCityDateKeyRef = useRef<string>("");

  // Load persisted user preference
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedLocationPref>;
        const matchedCountry = RAMADAN_COUNTRIES.find((x) => x.code === parsed.countryCode);
        if (matchedCountry) {
          setCountryCode(matchedCountry.code);
          if (parsed.customCity) {
            setIsCustomCityMode(true);
            setCustomCityInput(parsed.customCity);
            setAppliedCustomCity(parsed.customCity);
          } else if (parsed.cityName && matchedCountry.cities.some((ct) => ct.name === parsed.cityName)) {
            setCityName(parsed.cityName);
          } else {
            setCityName(matchedCountry.cities[0].name);
          }
        }
        if (parsed.isGps && typeof parsed.lat === "number" && typeof parsed.lng === "number") {
          setGpsCoords({ lat: parsed.lat, lng: parsed.lng });
        }
        if (typeof parsed.method === "number") setMethod(parsed.method);
        if (parsed.school === 0 || parsed.school === 1) setSchool(parsed.school);
        if (typeof parsed.timeZoneMode === "string") setTimeZoneMode(parsed.timeZoneMode);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist preference whenever changed
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: SavedLocationPref = {
        countryCode,
        cityName,
        customCity: isCustomCityMode && appliedCustomCity ? appliedCustomCity : undefined,
        lat: gpsCoords?.lat,
        lng: gpsCoords?.lng,
        isGps: Boolean(gpsCoords),
        method,
        school,
        timeZoneMode,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [
    hydrated,
    countryCode,
    cityName,
    isCustomCityMode,
    appliedCustomCity,
    gpsCoords,
    method,
    school,
    timeZoneMode,
  ]);

  const selectedCountry = useMemo(
    () => RAMADAN_COUNTRIES.find((x) => x.code === countryCode) || RAMADAN_COUNTRIES[0],
    [countryCode]
  );

  const selectedCityPreset = useMemo(() => {
    if (gpsCoords || isCustomCityMode) return null;
    return (
      selectedCountry.cities.find((ct) => ct.name === cityName) ||
      selectedCountry.cities[0]
    );
  }, [selectedCountry, cityName, gpsCoords, isCustomCityMode]);

  const activeTimeZone = useMemo(() => {
    if (timeZoneMode !== "auto") return timeZoneMode;
    if (bundle?.resolvedTimeZone) return bundle.resolvedTimeZone;
    if (selectedCityPreset?.timezone) return selectedCityPreset.timezone;
    if (typeof Intl !== "undefined") {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    }
    return "UTC";
  }, [timeZoneMode, bundle?.resolvedTimeZone, selectedCityPreset]);

  // Exact 1-second aligned live clock (ticks right after each wall-clock second boundary)
  useEffect(() => {
    let timerId: ReturnType<typeof setTimeout>;
    const scheduleNextTick = () => {
      const current = new Date();
      setNow(current);
      const msUntilNextSecond = 1000 - (current.getTime() % 1000) + 15;
      timerId = setTimeout(scheduleNextTick, msUntilNextSecond);
    };
    scheduleNextTick();
    return () => clearTimeout(timerId);
  }, []);

  // Automatically refresh data when midnight passes in the target city's timezone
  useEffect(() => {
    if (!bundle) return;
    const parts = getZonedDateParts(now, activeTimeZone);
    const key = formatDDMMYYYY(parts.year, parts.month, parts.day);
    if (lastCityDateKeyRef.current && lastCityDateKeyRef.current !== key) {
      lastCityDateKeyRef.current = key;
      setRefreshTick((t) => t + 1);
    } else if (!lastCityDateKeyRef.current) {
      lastCityDateKeyRef.current = key;
    }
  }, [now, activeTimeZone, bundle]);

  // Fetch real timings from AlAdhan API
  useEffect(() => {
    if (!hydrated) return;
    const controller = new AbortController();

    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const effectiveCity = isCustomCityMode
          ? appliedCustomCity.trim() || selectedCountry.cities[0].name
          : selectedCityPreset?.name || selectedCountry.cities[0].name;

        const browserTz =
          typeof Intl !== "undefined"
            ? Intl.DateTimeFormat().resolvedOptions().timeZone
            : "UTC";

        const timeZoneOverride =
          timeZoneMode !== "auto"
            ? timeZoneMode
            : gpsCoords
            ? browserTz
            : selectedCityPreset?.timezone;

        const data = await fetchRamadanTimesBundle(
          {
            lat: gpsCoords ? gpsCoords.lat : selectedCityPreset?.lat,
            lng: gpsCoords ? gpsCoords.lng : selectedCityPreset?.lng,
            city: effectiveCity,
            country: selectedCountry.apiCountry,
            method,
            school,
            timeZoneOverride,
          },
          controller.signal
        );

        setBundle(data);
        lastCityDateKeyRef.current = data.today.gregorianDate;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Failed to fetch timings"
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    load();
    return () => controller.abort();
  }, [
    hydrated,
    selectedCountry,
    selectedCityPreset,
    isCustomCityMode,
    appliedCustomCity,
    gpsCoords,
    method,
    school,
    timeZoneMode,
    refreshTick,
  ]);

  const handleCountryChange = useCallback((nextCode: string) => {
    const nextCountry = RAMADAN_COUNTRIES.find((x) => x.code === nextCode);
    if (!nextCountry) return;
    setGpsCoords(null);
    setGpsError(null);
    setIsCustomCityMode(false);
    setAppliedCustomCity("");
    setCustomCityInput("");
    setCountryCode(nextCountry.code);
    setCityName(nextCountry.cities[0].name);
    setMethod(nextCountry.defaultMethod);
    setSchool(nextCountry.defaultSchool ?? 0);
    setTimeZoneMode("auto");
  }, []);

  const handleCitySelectChange = useCallback((val: string) => {
    setGpsCoords(null);
    setGpsError(null);
    if (val === "__custom__") {
      setIsCustomCityMode(true);
      setTimeZoneMode("auto");
      return;
    }
    setIsCustomCityMode(false);
    setAppliedCustomCity("");
    setCityName(val);
    setTimeZoneMode("auto");
  }, []);

  const handleCustomCitySubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = customCityInput.trim();
      if (!trimmed) return;
      setGpsCoords(null);
      setGpsError(null);
      setIsCustomCityMode(true);
      setAppliedCustomCity(trimmed);
      setTimeZoneMode("auto");
    },
    [customCityInput]
  );

  const handleUseGps = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsError(c.gpsUnsupported);
      return;
    }
    setIsLocating(true);
    setGpsError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
        setTimeZoneMode("auto");
        setIsLocating(false);
      },
      () => {
        setGpsError(c.gpsDenied);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, [c.gpsDenied, c.gpsUnsupported]);

  const countdown = useMemo(() => {
    if (!bundle) return null;
    return computeRamadanCountdown(now, bundle.today, bundle.tomorrow, activeTimeZone);
  }, [now, bundle, activeTimeZone]);

  const liveClockHMS = useMemo(
    () => formatZonedClockHMS(now, activeTimeZone),
    [now, activeTimeZone]
  );

  const utcOffsetLabel = useMemo(
    () => getTimeZoneOffsetLabel(now, activeTimeZone),
    [now, activeTimeZone]
  );

  const displayLocationName = useMemo(() => {
    if (gpsCoords) {
      return `${c.gpsLabel} (${gpsCoords.lat.toFixed(2)}°, ${gpsCoords.lng.toFixed(2)}°)`;
    }
    const countryLabel = langKey === "de" ? selectedCountry.nameDe : selectedCountry.nameEn;
    const activeCity =
      isCustomCityMode && appliedCustomCity ? appliedCustomCity : cityName;
    return `${activeCity}, ${countryLabel}`;
  }, [gpsCoords, c.gpsLabel, langKey, selectedCountry, isCustomCityMode, appliedCustomCity, cityName]);

  const allTimezones = useMemo(() => {
    const set = new Set<string>(COMMON_TIMEZONES);
    if (bundle?.resolvedTimeZone) set.add(bundle.resolvedTimeZone);
    if (selectedCityPreset?.timezone) set.add(selectedCityPreset.timezone);
    return Array.from(set).sort();
  }, [bundle?.resolvedTimeZone, selectedCityPreset?.timezone]);

  const countdownHeading = useMemo(() => {
    if (!countdown) return "";
    if (countdown.phase === "fasting") return c.countdownUntilIftar;
    if (countdown.phase === "before_suhur") return c.countdownUntilSuhur;
    return c.countdownUntilTomorrowSuhur;
  }, [countdown, c]);

  const phaseLabel = useMemo(() => {
    if (!countdown) return "";
    if (countdown.phase === "fasting") return c.fastingActive;
    if (countdown.phase === "before_suhur") return c.suhurActive;
    return c.iftarDone;
  }, [countdown, c]);

  const todayGregorianKey = bundle?.today.gregorianDate || "";

  return (
    <section className="space-y-6" aria-label={c.sectionTitle}>
      {/* Controls Bar */}
      <Card className="border-border/80 bg-card shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle className="text-xl sm:text-2xl font-bold text-primary flex items-center gap-2">
                <Moon className="h-5 w-5 shrink-0" />
                <span>{c.sectionTitle}</span>
              </CardTitle>
              <CardDescription className="mt-1">{c.sectionSubtitle}</CardDescription>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleUseGps}
                disabled={isLocating}
                className="min-h-[40px] gap-1.5"
              >
                {isLocating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Navigation className="h-4 w-4 text-primary" />
                )}
                <span>{isLocating ? c.gpsLocating : c.useGps}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setRefreshTick((t) => t + 1)}
                disabled={isLoading}
                className="min-h-[40px] min-w-[40px]"
                aria-label={c.retry}
              >
                <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Country */}
            <div className="space-y-1.5">
              <Label htmlFor="ramadan-country" className="text-xs text-muted-foreground">
                {c.country}
              </Label>
              <Select value={countryCode} onValueChange={handleCountryChange}>
                <SelectTrigger id="ramadan-country" className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {RAMADAN_COUNTRIES.map((country) => (
                    <SelectItem key={country.code} value={country.code}>
                      {langKey === "de" ? country.nameDe : country.nameEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* City */}
            <div className="space-y-1.5">
              <Label htmlFor="ramadan-city" className="text-xs text-muted-foreground">
                {c.city}
              </Label>
              <Select
                value={isCustomCityMode ? "__custom__" : cityName}
                onValueChange={handleCitySelectChange}
              >
                <SelectTrigger id="ramadan-city" className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {selectedCountry.cities.map((ct) => (
                    <SelectItem key={ct.name} value={ct.name}>
                      {ct.name}
                    </SelectItem>
                  ))}
                  <SelectItem value="__custom__">{c.customCityOption}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Timezone */}
            <div className="space-y-1.5">
              <Label htmlFor="ramadan-tz" className="text-xs text-muted-foreground">
                {c.timezone}
              </Label>
              <Select value={timeZoneMode} onValueChange={setTimeZoneMode}>
                <SelectTrigger id="ramadan-tz" className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  <SelectItem value="auto">{c.timezoneAuto}</SelectItem>
                  {allTimezones.map((tz) => (
                    <SelectItem key={tz} value={tz}>
                      {tz}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Calculation Method */}
            <div className="space-y-1.5">
              <Label htmlFor="ramadan-method" className="text-xs text-muted-foreground">
                {c.method}
              </Label>
              <Select
                value={String(method)}
                onValueChange={(v) => setMethod(Number(v))}
              >
                <SelectTrigger id="ramadan-method" className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {CALCULATION_METHODS.map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>
                      {langKey === "de" ? m.labelDe : m.labelEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Asr School */}
            <div className="space-y-1.5">
              <Label htmlFor="ramadan-school" className="text-xs text-muted-foreground">
                {c.school}
              </Label>
              <Select
                value={String(school)}
                onValueChange={(v) => setSchool(v === "1" ? 1 : 0)}
              >
                <SelectTrigger id="ramadan-school" className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">{c.schoolStandard}</SelectItem>
                  <SelectItem value="1">{c.schoolHanafi}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isCustomCityMode && (
            <form
              onSubmit={handleCustomCitySubmit}
              className="flex flex-col sm:flex-row gap-2 pt-1"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={customCityInput}
                  onChange={(e) => setCustomCityInput(e.target.value)}
                  placeholder={c.customCityPlaceholder}
                  className="pl-9 h-10"
                />
              </div>
              <Button type="submit" className="h-10 px-5">
                {c.applyCity}
              </Button>
            </form>
          )}

          {gpsError && (
            <p className="text-xs text-destructive flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{gpsError}</span>
            </p>
          )}
        </CardContent>
      </Card>

      {/* Loading / Error State */}
      {isLoading && !bundle && (
        <Card className="border-border/80 bg-card">
          <CardContent className="py-12 flex flex-col items-center justify-center gap-3 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">{c.loading}</p>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm text-foreground">{c.errorTitle}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{error}</p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRefreshTick((t) => t + 1)}
            >
              {c.retry}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Live Ramadan Hero & Timings */}
      {bundle && countdown && (
        <>
          {/* Live Countdown & Local Clock Banner */}
          <Card className="border-primary/30 bg-card shadow-sm overflow-hidden">
            <CardContent className="p-5 sm:p-7 space-y-6">
              {/* Top Location + Live Local Clock Row */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-border/70">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-base sm:text-lg font-bold text-foreground">
                    <MapPin className="h-4 w-4 text-primary shrink-0" />
                    <span>{displayLocationName}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 text-primary/80" />
                      <span>
                        {activeTimeZone} ({utcOffsetLabel})
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-primary/80" />
                      <span>
                        {bundle.today.hijriDay} {bundle.today.hijriMonthEn}{" "}
                        {bundle.today.hijriYear} AH · {bundle.today.gregorianReadable}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Live City Clock (Exact Second) */}
                <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-background/70 px-4 py-2.5 self-start md:self-auto">
                  <Clock className="h-4 w-4 text-primary shrink-0" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground leading-none">
                      {c.localTime}
                    </p>
                    <p className="text-xl sm:text-2xl font-mono font-bold tabular-nums text-foreground leading-tight mt-0.5">
                      {liveClockHMS}
                    </p>
                  </div>
                </div>
              </div>

              {/* Center Live Countdown + Fasting Duration */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                    {phaseLabel}
                  </p>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    {countdownHeading}
                  </p>
                  <div className="flex items-baseline gap-3 flex-wrap">
                    <span className="text-4xl sm:text-5xl md:text-6xl font-mono font-bold tabular-nums tracking-tight text-primary leading-none">
                      {countdown.formattedHMS}
                    </span>
                    <span className="text-sm sm:text-base font-mono tabular-nums text-muted-foreground">
                      → {countdown.targetTimeHHMM}
                    </span>
                  </div>
                  <div className="pt-2 space-y-1.5 max-w-md">
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-500 rounded-full"
                        style={{ width: `${countdown.progressPercent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                      <span>
                        {c.fastingDuration}:{" "}
                        <strong className="text-foreground">
                          {formatDurationHM(bundle.today.fastingDurationMinutes, langKey)}
                        </strong>
                      </span>
                      <span>{countdown.progressPercent}%</span>
                    </div>
                  </div>
                </div>

                {/* Tomorrow's Real Astronomical Preview */}
                <div className="lg:col-span-5 rounded-xl border border-border/80 bg-muted/30 p-4 space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
                    <span>
                      {c.tomorrowPreview} · {bundle.tomorrow.gregorianReadable}
                    </span>
                    <span className="font-mono text-primary">
                      {bundle.tomorrow.hijriDay} {bundle.tomorrow.hijriMonthEn}
                    </span>
                  </p>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg border border-border/60 bg-card p-2.5">
                      <p className="text-[11px] text-muted-foreground">{c.tomorrowImsak}</p>
                      <p className="text-base font-mono font-bold tabular-nums text-foreground mt-0.5">
                        {bundle.tomorrow.imsak}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border/60 bg-card p-2.5">
                      <p className="text-[11px] text-muted-foreground">Fajr</p>
                      <p className="text-base font-mono font-bold tabular-nums text-primary mt-0.5">
                        {bundle.tomorrow.fajr}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border/60 bg-card p-2.5">
                      <p className="text-[11px] text-muted-foreground">Iftar</p>
                      <p className="text-base font-mono font-bold tabular-nums text-primary mt-0.5">
                        {bundle.tomorrow.maghrib}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3 Primary Fasting Times: Imsak, Suhur End (Fajr), Iftar (Maghrib) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                <div className="rounded-xl border border-border/80 bg-background/70 p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">{c.imsakLabel}</span>
                    <Sparkles className="h-4 w-4 text-primary/80" />
                  </div>
                  <p className="text-3xl font-mono font-bold tabular-nums text-foreground mt-2">
                    {bundle.today.imsak}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{c.imsakDesc}</p>
                </div>

                <div
                  className={cn(
                    "rounded-xl border p-4 flex flex-col justify-between",
                    countdown.targetName === "fajr"
                      ? "border-primary bg-primary/10"
                      : "border-border/80 bg-background/70"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">{c.suhurEndLabel}</span>
                    <Sunrise className="h-4 w-4 text-primary" />
                  </div>
                  <p className="text-3xl font-mono font-bold tabular-nums text-primary mt-2">
                    {bundle.today.fajr}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{c.suhurEndDesc}</p>
                </div>

                <div
                  className={cn(
                    "rounded-xl border p-4 flex flex-col justify-between",
                    countdown.targetName === "maghrib"
                      ? "border-primary bg-primary/10"
                      : "border-border/80 bg-background/70"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">{c.iftarLabel}</span>
                    <Sunset className="h-4 w-4 text-primary" />
                  </div>
                  <p className="text-3xl font-mono font-bold tabular-nums text-primary mt-2">
                    {bundle.today.maghrib}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{c.iftarDesc}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* All Other Daily Prayer & Night Times */}
          <Card className="border-border/80 bg-card shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Sun className="h-4 w-4 text-primary" />
                <span>{c.otherTimesTitle}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { label: c.sunrise, time: bundle.today.sunrise },
                  { label: c.dhuhr, time: bundle.today.dhuhr },
                  { label: c.asr, time: bundle.today.asr },
                  { label: c.isha, time: bundle.today.isha },
                  { label: c.midnight, time: bundle.today.midnight },
                  { label: c.lastthird, time: bundle.today.lastthird },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-border/75 bg-background/60 p-3 text-center"
                  >
                    <p className="text-xs text-muted-foreground leading-snug min-h-[2rem] flex items-center justify-center">
                      {item.label}
                    </p>
                    <p className="text-xl font-mono font-bold tabular-nums text-foreground mt-1">
                      {item.time}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-4">{c.sourceNote}</p>
            </CardContent>
          </Card>

          {/* Full 30-Day Ramadan Timetable */}
          {bundle.ramadanMonth.length > 0 && (
            <Card className="border-border/80 bg-card shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg sm:text-xl font-bold text-primary flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 shrink-0" />
                  <span>{c.calendarTitle(bundle.ramadanHijriYear)}</span>
                </CardTitle>
                <CardDescription>
                  {c.calendarSubtitle} · {displayLocationName} ({activeTimeZone})
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0 sm:p-6 sm:pt-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-border text-muted-foreground">
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">{c.colDay}</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">{c.colDate}</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-right">{c.colImsak}</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-right">{c.colFajr}</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-right">{c.colSunrise}</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-right">{c.colDhuhr}</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-right">{c.colAsr}</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-right text-primary">{c.colIftar}</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-right">{c.colIsha}</th>
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-right">{c.colDuration}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60 font-mono tabular-nums">
                      {bundle.ramadanMonth.map((day) => {
                        const isToday = day.gregorianDate === todayGregorianKey;
                        return (
                          <tr
                            key={`${day.hijriDay}-${day.gregorianDate}`}
                            className={cn(
                              "transition-colors hover:bg-muted/40",
                              isToday && "bg-primary/10 font-semibold"
                            )}
                          >
                            <td className="py-2.5 px-3 whitespace-nowrap font-sans">
                              <span>{day.hijriDay}.</span>
                              {isToday && (
                                <span className="ml-1.5 text-[11px] font-semibold text-primary">
                                  ({c.todayTag})
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap font-sans text-muted-foreground">
                              {day.gregorianReadable}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              {day.imsak}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap font-semibold">
                              {day.fajr}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap text-muted-foreground">
                              {day.sunrise}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              {day.dhuhr}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              {day.asr}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap font-bold text-primary">
                              {day.maghrib}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              {day.isha}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap font-sans text-muted-foreground">
                              {formatDurationHM(day.fastingDurationMinutes, langKey)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </section>
  );
}
