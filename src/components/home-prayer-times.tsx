"use client"

import { useEffect, useState, useCallback, useMemo } from "react"
import { useLanguage } from "./language-provider"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { MapPin, Sunrise, Sun, Sunset, Moon, Bell, ArrowRight } from "lucide-react"
import { Button } from "./ui/button"
import Link from "next/link"
import { cn } from "@/lib/utils"

const content = {
  de: {
    title: "Heutige Gebetszeiten",
    defaultCity: "Düsseldorf",
    viewAll: "Alle Zeiten",
    azanAlerts: "Azan-Alarm",
    nextPrayerPrefix: "Nächstes Gebet:",
    inLabel: "in",
    tomorrowSuffix: "(morgen)",
    hoursShort: "Std.",
    minutesShort: "Min.",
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
    nextPrayerPrefix: "Next prayer:",
    inLabel: "in",
    tomorrowSuffix: "(tomorrow)",
    hoursShort: "h",
    minutesShort: "m",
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

function parseMinutes(rawTime?: string): number | null {
  if (!rawTime) return null
  const match = rawTime.trim().match(/^(\d{1,2}):(\d{2})/)
  if (!match) return null
  const h = Number(match[1])
  const m = Number(match[2])
  if (Number.isNaN(h) || Number.isNaN(m)) return null
  return h * 60 + m
}

export function HomePrayerTimes() {
  const { language } = useLanguage()
  const c = content[language as keyof typeof content] || content.de
  const [timings, setTimings] = useState<Record<string, string>>(DEFAULT_TIMINGS)
  const [location, setLocation] = useState<string>(c.defaultCity)
  const [nowMinutes, setNowMinutes] = useState<number | null>(null)
  const [todayLabel, setTodayLabel] = useState<string>("")

  useEffect(() => {
    const updateClock = () => {
      const now = new Date()
      setNowMinutes(now.getHours() * 60 + now.getMinutes())
      setTodayLabel(
        now.toLocaleDateString(language === "de" ? "de-DE" : "en-US", {
          weekday: "short",
          day: "numeric",
          month: "short",
        })
      )
    }
    updateClock()
    const timer = window.setInterval(updateClock, 30_000)
    return () => window.clearInterval(timer)
  }, [language])

  const fetchTimings = useCallback(
    async (lat: number, lon: number, isFallback = false) => {
      try {
        const res = await fetch(
          `https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=4`
        )
        if (!res.ok) return
        const data = await res.json()
        if (data.code === 200 && data.data?.timings) {
          setTimings(data.data.timings)
          if (isFallback) {
            setLocation(c.defaultCity)
          } else {
            try {
              const locRes = await fetch(
                `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${language}`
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
    [language, c.defaultCity]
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
        diffHours: Math.floor(diff / 60),
        diffMins: diff % 60,
        isTomorrow: true,
      }
    }
    return null
  }, [nowMinutes, timings])

  return (
    <Card className="w-full border border-border/80 bg-card shadow-sm overflow-hidden rounded-2xl text-left">
      <CardHeader className="px-4 sm:px-6 pt-5 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <CardTitle className="text-lg sm:text-xl font-semibold tracking-tight">
              {c.title}
            </CardTitle>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>{location}</span>
              </span>
              {todayLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{todayLabel}</span>
                </>
              )}
              {nextPrayer && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-foreground tabular-nums">
                    {c.nextPrayerPrefix}{" "}
                    <span className="text-primary">
                      {c[prayerKeys[nextPrayer.name]]}
                    </span>{" "}
                    {c.inLabel}{" "}
                    {nextPrayer.diffHours > 0
                      ? `${nextPrayer.diffHours} ${c.hoursShort} ${nextPrayer.diffMins} ${c.minutesShort}`
                      : `${nextPrayer.diffMins} ${c.minutesShort}`}
                    {nextPrayer.isTomorrow ? ` ${c.tomorrowSuffix}` : ""}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="h-9 px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground whitespace-nowrap"
            >
              <Link href="/azan">
                <Bell className="mr-1.5 h-3.5 w-3.5" />
                {c.azanAlerts}
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-9 px-3 text-xs font-medium whitespace-nowrap"
            >
              <Link href="/prayer-times">
                {c.viewAll}
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-4 sm:px-6 pb-5 pt-0">
        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          {RELEVANT_PRAYERS.map((prayer) => {
            const Icon = prayerIcons[prayer]
            const isNext = nextPrayer?.name === prayer
            const timeStr = (timings[prayer] || "--:--").slice(0, 5)
            return (
              <div
                key={prayer}
                className={cn(
                  "flex flex-col items-center justify-center rounded-xl py-2.5 sm:py-3 px-1 sm:px-2 border transition-colors duration-150 text-center",
                  isNext
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border/60 bg-muted/30 text-foreground"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 mb-1 shrink-0",
                    isNext ? "text-primary" : "text-muted-foreground"
                  )}
                />
                <span
                  className={cn(
                    "text-[11px] sm:text-xs font-medium leading-tight",
                    isNext ? "text-primary font-semibold" : "text-muted-foreground"
                  )}
                >
                  {c[prayerKeys[prayer]]}
                </span>
                <span className="mt-1 text-sm sm:text-base font-bold tabular-nums tracking-tight">
                  {timeStr}
                </span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
