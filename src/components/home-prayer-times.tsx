"use client"

import { useEffect, useState, useCallback, useMemo } from "react"
import { useLanguage } from "./language-provider"
import { Card, CardContent } from "./ui/card"
import {
  MapPin,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  Bell,
  ArrowRight,
  Calendar,
  Clock,
} from "lucide-react"
import { Button } from "./ui/button"
import Link from "next/link"
import { cn } from "@/lib/utils"

const content = {
  de: {
    title: "Heutige Gebetszeiten",
    defaultCity: "Düsseldorf",
    viewAll: "Alle Zeiten",
    azanAlerts: "Azan-Alarm",
    nextPrayerLabel: "Nächstes Gebet",
    inLabel: "in",
    tomorrowSuffix: "morgen",
    hoursShort: "Std.",
    minutesShort: "Min.",
    hijriEra: "n. H.",
    fajr: "Fajr",
    dhuhr: "Dhuhr",
    asr: "Asr",
    maghrib: "Maghrib",
    isha: "Isha",
  },
  en: {
    title: "Today's Prayer Times",
    defaultCity: "Düsseldorf",
    viewAll: "All times",
    azanAlerts: "Adhan alerts",
    nextPrayerLabel: "Next prayer",
    inLabel: "in",
    tomorrowSuffix: "tomorrow",
    hoursShort: "h",
    minutesShort: "m",
    hijriEra: "AH",
    fajr: "Fajr",
    dhuhr: "Dhuhr",
    asr: "Asr",
    maghrib: "Maghrib",
    isha: "Isha",
  },
}

const DEFAULT_COORDS = { lat: 51.2277, lon: 6.7735 }
const DEFAULT_TIMINGS: Record<string, string> = {
  Fajr: "06:07",
  Dhuhr: "12:21",
  Asr: "14:14",
  Maghrib: "16:31",
  Isha: "18:01",
}

const RELEVANT_PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const

const prayerIcons: Record<string, typeof Sun> = {
  Fajr: Sunrise,
  Dhuhr: Sun,
  Asr: Sun,
  Maghrib: Sunset,
  Isha: Moon,
}

const prayerKeys: Record<string, keyof typeof content.de> = {
  Fajr: "fajr",
  Dhuhr: "dhuhr",
  Asr: "asr",
  Maghrib: "maghrib",
  Isha: "isha",
}

function cleanTime(raw?: string): string {
  if (!raw) return "--:--"
  const cleaned = raw.replace(/\s*\([^)]*\)/g, "").trim()
  const match = cleaned.match(/^(\d{1,2}):(\d{2})/)
  if (!match) return "--:--"
  return `${match[1].padStart(2, "0")}:${match[2]}`
}

function parseMinutes(rawTime?: string): number | null {
  const cleaned = cleanTime(rawTime)
  const match = cleaned.match(/^(\d{2}):(\d{2})$/)
  if (!match) return null
  const h = Number(match[1])
  const m = Number(match[2])
  if (Number.isNaN(h) || Number.isNaN(m)) return null
  return h * 60 + m
}

function formatFallbackHijriDate(date: Date, language: string): string {
  try {
    const locale = language === "de" ? "de-DE-u-ca-islamic-umalqura" : "en-US-u-ca-islamic-umalqura"
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date)
  } catch {
    return ""
  }
}

export function HomePrayerTimes() {
  const { language } = useLanguage()
  const langKey = language === "en" ? "en" : "de"
  const c = content[langKey]

  const [timings, setTimings] = useState<Record<string, string>>(DEFAULT_TIMINGS)
  const [location, setLocation] = useState<string>(c.defaultCity)
  const [nowMinutes, setNowMinutes] = useState<number | null>(null)
  const [gregorianLabel, setGregorianLabel] = useState<string>("")
  const [hijriLabel, setHijriLabel] = useState<string>("")
  const [apiHijri, setApiHijri] = useState<{
    day: string
    monthEn: string
    year: string
  } | null>(null)

  useEffect(() => {
    const updateClock = () => {
      const now = new Date()
      setNowMinutes(now.getHours() * 60 + now.getMinutes())
      setGregorianLabel(
        now.toLocaleDateString(langKey === "de" ? "de-DE" : "en-US", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      )
      setHijriLabel((prev) => prev || formatFallbackHijriDate(now, langKey))
    }
    updateClock()
    const timer = window.setInterval(updateClock, 15_000)
    return () => window.clearInterval(timer)
  }, [langKey])

  const formattedHijriDate = useMemo(() => {
    if (apiHijri) {
      return langKey === "de"
        ? `${apiHijri.day}. ${apiHijri.monthEn} ${apiHijri.year} ${c.hijriEra}`
        : `${apiHijri.day} ${apiHijri.monthEn} ${apiHijri.year} ${c.hijriEra}`
    }
    return hijriLabel
  }, [apiHijri, hijriLabel, langKey, c.hijriEra])

  const fetchTimings = useCallback(
    async (lat: number, lon: number, isFallback = false) => {
      try {
        const res = await fetch(
          `https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=13`
        )
        if (!res.ok) return
        const data = await res.json()
        if (data.code === 200 && data.data?.timings) {
          setTimings(data.data.timings)
          const h = data.data?.date?.hijri
          if (h?.day && h?.month?.en && h?.year) {
            setApiHijri({
              day: String(Number(h.day)),
              monthEn: h.month.en,
              year: String(h.year),
            })
          }
          if (isFallback) {
            setLocation(c.defaultCity)
          } else {
            try {
              const locRes = await fetch(
                `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${langKey}`
              )
              if (locRes.ok) {
                const locData = await locRes.json()
                setLocation(locData.city || locData.locality || c.defaultCity)
              } else {
                setLocation(c.defaultCity)
              }
            } catch {
              setLocation(c.defaultCity)
            }
          }
        }
      } catch {
        // Keep DEFAULT_TIMINGS on network errors
      }
    },
    [langKey, c.defaultCity]
  )

  useEffect(() => {
    if (typeof window !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchTimings(pos.coords.latitude, pos.coords.longitude, false),
        () => fetchTimings(DEFAULT_COORDS.lat, DEFAULT_COORDS.lon, true),
        { timeout: 5000 }
      )
    } else {
      fetchTimings(DEFAULT_COORDS.lat, DEFAULT_COORDS.lon, true)
    }
  }, [fetchTimings])

  const nextPrayer = useMemo(() => {
    if (nowMinutes === null) return null
    for (const prayer of RELEVANT_PRAYERS) {
      const mins = parseMinutes(timings[prayer])
      if (mins !== null && mins > nowMinutes) {
        const diff = mins - nowMinutes
        return {
          name: prayer,
          time: cleanTime(timings[prayer]),
          diffHours: Math.floor(diff / 60),
          diffMins: diff % 60,
          isTomorrow: false,
        }
      }
    }
    const fajrMins = parseMinutes(timings.Fajr)
    if (fajrMins !== null) {
      const diff = 24 * 60 - nowMinutes + fajrMins
      return {
        name: "Fajr" as const,
        time: cleanTime(timings.Fajr),
        diffHours: Math.floor(diff / 60),
        diffMins: diff % 60,
        isTomorrow: true,
      }
    }
    return null
  }, [nowMinutes, timings])

  return (
    <Card className="w-full border border-border/80 bg-card shadow-sm overflow-hidden rounded-2xl text-left">
      <CardContent className="p-4 sm:p-6 space-y-5">
        {/* Top Row: Title + Location + Stacked Hijri & Gregorian Dates | Next Prayer Highlight */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
                {c.title}
              </h2>
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-primary">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>{location}</span>
              </span>
            </div>

            {/* Stacked Hijri & Gregorian Dates (untereinander) */}
            {(formattedHijriDate || gregorianLabel) && (
              <div className="flex items-start gap-2 text-xs sm:text-sm">
                <Calendar className="h-4 w-4 text-primary/80 shrink-0 mt-0.5" />
                <div className="flex flex-col gap-0.5 leading-snug">
                  {formattedHijriDate && (
                    <span className="font-semibold text-foreground">
                      {formattedHijriDate}
                    </span>
                  )}
                  {gregorianLabel && (
                    <span className="text-muted-foreground">
                      {gregorianLabel}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Next Prayer Status Panel */}
          {nextPrayer && (
            <div className="flex items-center justify-between sm:justify-start gap-3 rounded-xl border border-primary/35 bg-primary/10 px-3.5 py-2.5 shrink-0">
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-primary shrink-0" />
                <div className="leading-tight">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    {c.nextPrayerLabel}
                  </p>
                  <p className="text-sm sm:text-base font-bold text-foreground mt-0.5 tabular-nums">
                    <span className="text-primary">
                      {c[prayerKeys[nextPrayer.name]]}
                    </span>{" "}
                    <span className="font-normal text-muted-foreground">
                      {c.inLabel}
                    </span>{" "}
                    {nextPrayer.diffHours > 0
                      ? `${nextPrayer.diffHours} ${c.hoursShort} ${nextPrayer.diffMins} ${c.minutesShort}`
                      : `${nextPrayer.diffMins} ${c.minutesShort}`}
                    {nextPrayer.isTomorrow ? ` (${c.tomorrowSuffix})` : ""}
                  </p>
                </div>
              </div>
              <span className="text-base sm:text-lg font-mono font-bold tabular-nums text-primary pl-2 border-l border-primary/25">
                {nextPrayer.time}
              </span>
            </div>
          )}
        </div>

        {/* 5 Daily Prayer Times Grid */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
          {RELEVANT_PRAYERS.map((prayer) => {
            const Icon = prayerIcons[prayer]
            const isNext = nextPrayer?.name === prayer
            const timeStr = cleanTime(timings[prayer])
            return (
              <div
                key={prayer}
                className={cn(
                  "flex flex-col items-center justify-center rounded-xl py-2.5 sm:py-3.5 px-1 sm:px-2 border transition-colors duration-150 text-center",
                  isNext
                    ? "border-primary bg-primary/15 shadow-xs"
                    : "border-border/70 bg-muted/30"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 mb-1.5 shrink-0",
                    isNext ? "text-primary" : "text-muted-foreground"
                  )}
                />
                <span
                  className={cn(
                    "text-[10px] sm:text-xs font-semibold uppercase tracking-wide leading-none",
                    isNext ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {c[prayerKeys[prayer]]}
                </span>
                <span className="mt-1.5 text-sm sm:text-lg font-mono font-bold tabular-nums tracking-tight text-foreground">
                  {timeStr}
                </span>
              </div>
            )
          })}
        </div>

        {/* Clean Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border/60">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="h-9 px-3 text-xs sm:text-sm font-medium text-muted-foreground hover:text-primary"
          >
            <Link href="/azan" className="inline-flex items-center gap-1.5">
              <Bell className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>{c.azanAlerts}</span>
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 px-3.5 text-xs sm:text-sm font-medium border-primary/35 hover:border-primary hover:bg-primary/10"
          >
            <Link href="/prayer-times" className="inline-flex items-center gap-1.5">
              <span>{c.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5 text-primary shrink-0" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
