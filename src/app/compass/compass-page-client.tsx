"use client";

import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { Compass, LocateFixed, Loader2, Search, CheckCircle2, Smartphone } from "lucide-react";
import { useAuthState } from "react-firebase-hooks/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/components/language-provider";
import { auth } from "@/lib/firebase";
import {
  DEFAULT_LOCATION_SETTINGS,
  savePrayerLocation,
  subscribeToPrayerLocation,
  type PrayerLocationSettings,
} from "@/lib/prayer-notifications";
import { cn } from "@/lib/utils";

interface Content {
  pageTitle: string;
  pageDescription: string;
  calculating: string;
  qiblaDirection: string;
  distance: string;
  perfectlyAligned: string;
  turnLeft: string;
  turnRight: string;
  enableSensor: string;
  sensorActive: string;
  sensorFallback: string;
  sensorDenied: string;
  detectGps: string;
  cityPlaceholder: string;
  searchCity: string;
  locationLabel: string;
  cityNotFound: string;
  gpsFailed: string;
  cardinals: { n: string; e: string; s: string; w: string };
}

const content: Record<"de" | "en", Content> = {
  de: {
    pageTitle: "Qibla-Kompass",
    pageDescription:
      "Richte dein Gerät aus oder prüfe den exakten Winkel zur Kaaba in Mekka.",
    calculating: "Berechne Qibla-Richtung...",
    qiblaDirection: "Qibla-Winkel",
    distance: "Entfernung nach Mekka",
    perfectlyAligned: "Perfekt auf die Qibla ausgerichtet!",
    turnLeft: "Nach links drehen",
    turnRight: "Nach rechts drehen",
    enableSensor: "Live-Kompass aktivieren",
    sensorActive: "Live-Kompass aktiv",
    sensorFallback:
      "Kein Live-Kompasssensor erkannt – nutze den angezeigten Gradwinkel ab geografisch Nord.",
    sensorDenied:
      "Kompass-Berechtigung wurde abgelehnt. Der exakte Qibla-Winkel wird trotzdem angezeigt.",
    detectGps: "GPS aktualisieren",
    cityPlaceholder: "Stadt suchen (z. B. Berlin, DE)",
    searchCity: "Suchen",
    locationLabel: "Standort",
    cityNotFound: "Stadt nicht gefunden. Bitte versuche z. B. 'Berlin, Germany'.",
    gpsFailed: "GPS nicht verfügbar – gespeicherter Standort wird verwendet.",
    cardinals: { n: "N", e: "O", s: "S", w: "W" },
  },
  en: {
    pageTitle: "Qibla Compass",
    pageDescription:
      "Align your device or check the exact great-circle bearing to the Kaaba in Mecca.",
    calculating: "Calculating Qibla bearing...",
    qiblaDirection: "Qibla Bearing",
    distance: "Distance to Mecca",
    perfectlyAligned: "Perfectly aligned to Qibla!",
    turnLeft: "Turn left",
    turnRight: "Turn right",
    enableSensor: "Enable Live Compass",
    sensorActive: "Live compass active",
    sensorFallback:
      "No live compass sensor detected — use the exact degree angle clockwise from true North.",
    sensorDenied:
      "Compass sensor permission was denied. Your exact Qibla degree angle is still displayed.",
    detectGps: "Use GPS",
    cityPlaceholder: "Search city (e.g. London, UK)",
    searchCity: "Search",
    locationLabel: "Location",
    cityNotFound: "City not found. Try 'London, UK'.",
    gpsFailed: "GPS unavailable — using your saved location.",
    cardinals: { n: "N", e: "E", s: "S", w: "W" },
  },
};

const KAABA_LAT = 21.4225;
const KAABA_LNG = 39.8262;

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

function toDegrees(radians: number) {
  return (radians * 180) / Math.PI;
}

function computeQibla(lat: number, lng: number): { bearing: number; distanceKm: number } {
  const userLatRad = toRadians(lat);
  const kaabaLatRad = toRadians(KAABA_LAT);
  const deltaLng = toRadians(KAABA_LNG - lng);

  const y = Math.sin(deltaLng) * Math.cos(kaabaLatRad);
  const x =
    Math.cos(userLatRad) * Math.sin(kaabaLatRad) -
    Math.sin(userLatRad) * Math.cos(kaabaLatRad) * Math.cos(deltaLng);
  const bearing = (toDegrees(Math.atan2(y, x)) + 360) % 360;

  const R = 6371;
  const dLat = toRadians(KAABA_LAT - lat);
  const dLon = toRadians(KAABA_LNG - lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(userLatRad) * Math.cos(kaabaLatRad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const centralAngle = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return { bearing, distanceKm: R * centralAngle };
}

interface CustomDeviceOrientationEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

type OrientationCtor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<PermissionState>;
};

export default function CompassPageClient() {
  const { language } = useLanguage();
  const langKey = language === "en" ? "en" : "de";
  const c = content[langKey];
  const [user] = useAuthState(auth);

  const [location, setLocation] = useState<PrayerLocationSettings>(DEFAULT_LOCATION_SETTINGS);
  const [heading, setHeading] = useState<number>(0);
  const [hasLiveSensor, setHasLiveSensor] = useState(false);
  const [needsIosSensorTap, setNeedsIosSensorTap] = useState(false);
  const [sensorDenied, setSensorDenied] = useState(false);
  const [cityQuery, setCityQuery] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const listenerAttachedRef = useRef(false);

  // Sync with saved prayer location so Qibla works immediately even on desktop or without GPS
  useEffect(() => {
    const unsub = subscribeToPrayerLocation(user?.uid, (saved) => {
      setLocation(saved);
    });
    return () => unsub();
  }, [user?.uid]);

  const { bearing: qiblaDirection, distanceKm: distance } = useMemo(
    () => computeQibla(location.latitude, location.longitude),
    [location.latitude, location.longitude]
  );

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    const e = event as CustomDeviceOrientationEvent;
    let nextHeading: number | null = null;

    if (typeof e.webkitCompassHeading === "number" && Number.isFinite(e.webkitCompassHeading)) {
      // iOS provides true/magnetic heading directly clockwise from North (0..360)
      nextHeading = e.webkitCompassHeading;
    } else if (typeof e.alpha === "number" && Number.isFinite(e.alpha)) {
      // Standard W3C / Android alpha increases counter-clockwise -> convert to clockwise compass heading
      nextHeading = (360 - e.alpha) % 360;
    }

    if (nextHeading !== null) {
      setHasLiveSensor(true);
      setHeading((nextHeading + 360) % 360);
    }
  }, []);

  const attachSensorListeners = useCallback(() => {
    if (typeof window === "undefined" || listenerAttachedRef.current) return;
    if ("ondeviceorientationabsolute" in window) {
      window.addEventListener("deviceorientationabsolute", handleOrientation as EventListener, true);
    }
    window.addEventListener("deviceorientation", handleOrientation, true);
    listenerAttachedRef.current = true;
  }, [handleOrientation]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const ctor = window.DeviceOrientationEvent as OrientationCtor | undefined;
    if (ctor && typeof ctor.requestPermission === "function") {
      // iOS 13+: requestPermission MUST be triggered by a user tap, never inside useEffect
      setNeedsIosSensorTap(true);
    } else if (ctor) {
      attachSensorListeners();
    }

    return () => {
      if (listenerAttachedRef.current) {
        window.removeEventListener(
          "deviceorientationabsolute",
          handleOrientation as EventListener,
          true
        );
        window.removeEventListener("deviceorientation", handleOrientation, true);
        listenerAttachedRef.current = false;
      }
    };
  }, [attachSensorListeners, handleOrientation]);

  const handleEnableIosSensor = async () => {
    const ctor = window.DeviceOrientationEvent as OrientationCtor | undefined;
    if (!ctor || typeof ctor.requestPermission !== "function") return;
    try {
      const res = await ctor.requestPermission();
      if (res === "granted") {
        setNeedsIosSensorTap(false);
        setSensorDenied(false);
        attachSensorListeners();
      } else {
        setSensorDenied(true);
      }
    } catch {
      setSensorDenied(true);
    }
  };

  const handleDetectGps = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setNotice(c.gpsFailed);
      return;
    }
    setIsLocating(true);
    setNotice(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          let city = location.city;
          let country = location.country;
          try {
            const res = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${langKey}`
            );
            if (res.ok) {
              const data = await res.json();
              city = data.city || data.locality || city;
              country = data.countryName || country;
            }
          } catch {
            // keep existing label
          }
          const updated = await savePrayerLocation(user?.uid, {
            latitude: lat,
            longitude: lon,
            city,
            country,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || location.timezone,
            method: location.method,
          });
          setLocation(updated);
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        setIsLocating(false);
        setNotice(c.gpsFailed);
      },
      { timeout: 7000 }
    );
  }, [c.gpsFailed, langKey, location.city, location.country, location.method, location.timezone, user?.uid]);

  const handleCitySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityQuery.trim()) return;
    setIsLocating(true);
    setNotice(null);
    try {
      const [cityPart, countryPart] = cityQuery.split(",").map((s) => s.trim());
      const res = await fetch(
        `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(cityPart)}&country=${encodeURIComponent(countryPart || "")}&method=${location.method}`
      );
      const data = await res.json();
      if (data?.code === 200 && data?.data?.meta) {
        const meta = data.data.meta;
        const updated = await savePrayerLocation(user?.uid, {
          latitude: Number(meta.latitude) || location.latitude,
          longitude: Number(meta.longitude) || location.longitude,
          city: cityPart,
          country: countryPart || "",
          timezone: meta.timezone || location.timezone,
          method: location.method,
        });
        setLocation(updated);
        setCityQuery("");
      } else {
        setNotice(c.cityNotFound);
      }
    } catch {
      setNotice(c.cityNotFound);
    } finally {
      setIsLocating(false);
    }
  };

  // Signed shortest rotation from current heading to Qibla (-180..+180)
  const signedDelta = useMemo(() => {
    let delta = ((qiblaDirection - heading + 540) % 360) - 180;
    if (delta === -180) delta = 180;
    return delta;
  }, [qiblaDirection, heading]);

  const absDeviation = Math.abs(signedDelta);
  const isAligned = hasLiveSensor && absDeviation < 4;

  const locationDisplay = location.country
    ? `${location.city}, ${location.country}`
    : location.city;

  return (
    <div className="flex-grow flex flex-col items-center justify-center bg-background text-foreground px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10">
      <div className="w-full max-w-md text-center space-y-4">
        <header className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">{c.pageTitle}</h1>
          <p className="text-muted-foreground text-sm sm:text-base">{c.pageDescription}</p>
        </header>

        {/* Location Controls */}
        <div className="rounded-2xl border border-border bg-card p-3.5 space-y-2.5 text-left">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm text-muted-foreground truncate">
              {c.locationLabel}:{" "}
              <strong className="font-semibold text-foreground">{locationDisplay}</strong>
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDetectGps}
              disabled={isLocating}
              className="shrink-0 gap-1.5"
            >
              {isLocating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LocateFixed className="h-3.5 w-3.5" />
              )}
              {c.detectGps}
            </Button>
          </div>
          <form onSubmit={handleCitySearch} className="flex gap-2">
            <Input
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
              placeholder={c.cityPlaceholder}
              aria-label={c.cityPlaceholder}
            />
            <Button type="submit" variant="secondary" disabled={isLocating || !cityQuery.trim()}>
              <Search className="h-4 w-4 sm:mr-1.5" />
              <span className="hidden sm:inline">{c.searchCity}</span>
            </Button>
          </form>
          {notice && <p className="text-xs text-amber-700 dark:text-amber-300">{notice}</p>}
        </div>

        {/* Live alignment status */}
        <div className="flex flex-col items-center gap-6">
          {hasLiveSensor ? (
            <div
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm sm:text-base font-semibold transition-colors",
                isAligned
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                  : "bg-muted text-foreground"
              )}
            >
              {isAligned ? (
                <>
                  <CheckCircle2 className="h-5 w-5" />
                  <span>{c.perfectlyAligned}</span>
                </>
              ) : (
                <span>
                  {signedDelta > 0 ? c.turnRight : c.turnLeft} · {Math.round(absDeviation)}°
                </span>
              )}
            </div>
          ) : needsIosSensorTap ? (
            <Button
              type="button"
              onClick={handleEnableIosSensor}
              className="gap-2"
              size="sm"
            >
              <Smartphone className="h-4 w-4" />
              {c.enableSensor}
            </Button>
          ) : null}

          {sensorDenied && (
            <p className="text-xs text-amber-700 dark:text-amber-300 max-w-xs">{c.sensorDenied}</p>
          )}

          {/* Compass Dial */}
          <div className="relative">
            {/* Fixed top alignment marker */}
            <div
              className={cn(
                "absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 transition-colors",
                isAligned ? "text-emerald-600 dark:text-emerald-400" : "text-primary"
              )}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0L22 22H2L12 0z" transform="rotate(180 12 12)" />
              </svg>
            </div>

            <div
              className={cn(
                "relative w-64 h-64 sm:w-72 sm:h-72 rounded-full transition-transform duration-150",
                isAligned && "ring-4 ring-emerald-500/40"
              )}
              style={{ transform: `rotate(${-heading}deg)` }}
            >
              <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
                <circle
                  cx="100"
                  cy="100"
                  r="98"
                  fill="hsl(var(--muted))"
                  stroke="hsl(var(--border))"
                  strokeWidth="1.5"
                />
                {Array.from({ length: 120 }).map((_, i) => (
                  <line
                    key={i}
                    x1="100"
                    y1="2"
                    x2="100"
                    y2={i % 30 === 0 ? "14" : i % 5 === 0 ? "10" : "6"}
                    stroke="hsl(var(--muted-foreground))"
                    strokeWidth={i % 30 === 0 ? "1.5" : i % 5 === 0 ? "1" : "0.5"}
                    transform={`rotate(${i * 3}, 100, 100)`}
                  />
                ))}
              </svg>

              <div className="absolute inset-0 flex items-center justify-center text-base font-bold text-muted-foreground select-none">
                <span className="absolute top-4 text-primary">{c.cardinals.n}</span>
                <span className="absolute bottom-4">{c.cardinals.s}</span>
                <span className="absolute left-4">{c.cardinals.w}</span>
                <span className="absolute right-4">{c.cardinals.e}</span>
              </div>

              {/* Qibla Bearing Pointer & Kaaba Icon */}
              <div
                className="absolute inset-0"
                style={{ transform: `rotate(${qiblaDirection}deg)` }}
              >
                <div className="absolute left-1/2 top-8 bottom-1/2 w-0.5 -translate-x-1/2 bg-primary/70 rounded-full" />
                <div
                  className="absolute top-5 left-1/2 -translate-x-1/2 text-primary bg-background/90 rounded-full p-1 shadow-sm border border-primary/30"
                  title="Kaaba"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 10.13V21a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-10.87M2 10.13l10 7.88L22 10.13M18.5 3.19 5.5 12.81" />
                    <path d="M12 22V18" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Numeric Readout */}
          <div className="grid grid-cols-2 gap-3 w-full">
            <div className="rounded-xl border border-border bg-card p-3">
              <p className="text-xs text-muted-foreground">{c.qiblaDirection}</p>
              <p className="text-2xl font-bold tabular-nums text-primary mt-0.5">
                {qiblaDirection.toFixed(1)}°
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3">
              <p className="text-xs text-muted-foreground">{c.distance}</p>
              <p className="text-2xl font-bold tabular-nums text-foreground mt-0.5">
                {Math.round(distance).toLocaleString(langKey === "de" ? "de-DE" : "en-US")} km
              </p>
            </div>
          </div>

          {!hasLiveSensor && !needsIosSensorTap && (
            <p className="text-xs text-muted-foreground flex items-center justify-center gap-1.5 max-w-sm">
              <Compass className="h-3.5 w-3.5 shrink-0" />
              <span>{c.sensorFallback}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
