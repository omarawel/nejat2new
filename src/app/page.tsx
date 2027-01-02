"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Star,
  LayoutDashboard,
  BookOpen,
  ShieldCheck,
  Globe,
  Heart,
  Search,
  X,
  Compass,
  Clock,
  Mic,
  Sparkles,
} from "lucide-react"
import Link from "next/link"
import { useLanguage } from "@/components/language-provider"
import { useMemo, useState, useEffect, useCallback } from "react"
import { allTools } from "@/lib/tools"
import {
  saveStoredFavoriteTools,
  sortToolsWithFavorites,
  subscribeFavoriteTools,
  syncFavoriteToolsToCloud,
  toggleFavoriteToolKey,
} from "@/lib/favorite-tools"
import { AdBanner } from "@/components/ad-banner"
import { HomeGoogleAd } from "@/components/adsense-loader"
import { cn, transformDropboxUrl } from "@/lib/utils"
import { HadithOfTheDayCard } from "@/components/hadith-of-the-day-card"
import { useAuthState } from "react-firebase-hooks/auth"
import { auth, db } from "@/lib/firebase"
import { HomePrayerTimes } from "@/components/home-prayer-times"
import { HomeEditorialFeed } from "@/components/home-editorial-feed"
import { doc, onSnapshot } from "firebase/firestore"
import { PageContent } from "@/lib/content"
import Image from "next/image"
import {
  SeoKnowledgeBlock,
  type BilingualFactItem,
  type BilingualQaItem,
} from "@/components/seo-knowledge-block"
import { buildFaqPageSchema } from "@/lib/seo"

const FeatureCard = ({
  icon,
  name,
  toolKey,
  isPro,
  isFavorite,
}: {
  icon: string
  name: string
  toolKey: string
  isPro?: boolean
  isFavorite?: boolean
}) => {
  return (
    <div
      className={cn(
        "relative flex flex-col justify-center items-center p-2.5 pt-4 border rounded-xl bg-card text-card-foreground hover:border-primary/45 hover:bg-accent/60 cursor-pointer transition-colors duration-150 min-h-[100px] h-full",
        isFavorite ? "border-primary/55 bg-primary/[0.06]" : "border-border/80"
      )}
    >
      {isPro && (
        <span className="absolute top-1.5 right-2 text-[10px] font-semibold tracking-tight text-primary/80">
          Pro
        </span>
      )}
      <div
        className={cn(
          "text-2xl sm:text-3xl leading-none",
          toolKey === "ar_qibla" && "text-primary",
          toolKey === "hatim" && "text-xl"
        )}
      >
        {icon}
      </div>
      <div className="mt-2 text-[11px] sm:text-xs text-center font-medium leading-tight break-words line-clamp-2">
        {name}
      </div>
    </div>
  )
}

const content = {
  de: {
    title: "Dein digitaler Begleiter für den islamischen Alltag",
    description:
      "Koran-Studium, authentische Hadithe, genaue Gebetszeiten, Zakat-Berechnung und vertiefende Wissensartikel — zweisprachig auf Deutsch und Englisch.",
    button: "Kostenlos starten",
    loginButton: "Anmelden",
    dashboardButton: "Mein Dashboard",
    dailyLabel: "Tägliche Routinen",
    dailyActions: [
      { href: "/quran", label: "Koran lesen", sub: "114 Suren & Audio", icon: BookOpen },
      { href: "/dhikr", label: "Morgen- & Abend-Dhikr", sub: "Tägliche Adhkar", icon: Sparkles },
      { href: "/compass", label: "Qibla-Kompass", sub: "Richtung Mekka", icon: Compass },
      { href: "/khutbah-of-the-week", label: "Khutbah der Woche", sub: "Freitagsansprache", icon: Mic },
    ],
    sectionTitle: "Alle Werkzeuge für deinen Iman",
    searchPlaceholder: "Werkzeuge schnell durchsuchen (z. B. Koran, Zakat, Qibla, Hadith)...",
    clearSearch: "Suche löschen",
    toolsCount: (shown: number, total: number) =>
      shown === total ? `${total} Werkzeuge` : `${shown} von ${total} Treffern`,
    favoritesHint: "Tippe auf ★, um Funktionen ganz oben anzuheften",
    favoritesPinnedCount: (count: number) =>
      count === 1 ? "1 Favorit ganz oben" : `${count} Favoriten ganz oben`,
    favoritesOnly: "Nur Favoriten",
    addFavoriteLabel: (name: string) => `${name} als Favorit anheften`,
    removeFavoriteLabel: (name: string) => `${name} aus Favoriten entfernen`,
    noToolsFound: "Kein Werkzeug passt zu deiner Suche.",
    resetSearch: "Suche zurücksetzen",
    premiumTitle: "Nejat Pro: Mehr als nur eine App",
    premiumDescription:
      "Schalte erweiterte Werkzeuge frei, genieße eine werbefreie Erfahrung und unterstütze ein Projekt, das Technologie und Spiritualität verbindet.",
    premiumButton: "Mitglied werden",
    visionTitle: "Unsere Mission",
    visionText:
      "Nejat Pro wurde entwickelt, um authentisches islamisches Wissen auf Deutsch und Englisch strukturiert, respektvoll und modern zugänglich zu machen. Wir glauben daran, dass Wissen der Schlüssel zur Erlösung (Nejat) ist.",
    values: [
      {
        icon: BookOpen,
        title: "Authentizität",
        desc: "Unsere Inhalte basieren auf vertrauenswürdigen Quellen von Koran und Sunnah und werden redaktionell gepflegt.",
      },
      {
        icon: Globe,
        title: "Zweisprachig & Global",
        desc: "Ein Begleiter für die Ummah – vollständig auf Deutsch und Englisch für Alltag, Familie und Studium.",
      },
      {
        icon: ShieldCheck,
        title: "Praktische Werkzeuge",
        desc: "Von Gebetszeiten und Qibla-Kompass bis zum Zakat-Rechner und Lernpfaden an einem Ort.",
      },
    ],
  },
  en: {
    title: "Your Digital Companion for Islamic Life",
    description:
      "Quran study, authentic Hadiths, accurate prayer times, Zakat calculation, and editorial knowledge — fully bilingual in English and German.",
    button: "Start Free",
    loginButton: "Sign in",
    dashboardButton: "My Dashboard",
    dailyLabel: "Daily Essentials",
    dailyActions: [
      { href: "/quran", label: "Read Quran", sub: "114 Surahs & Audio", icon: BookOpen },
      { href: "/dhikr", label: "Morning & Evening Dhikr", sub: "Daily Adhkar", icon: Sparkles },
      { href: "/compass", label: "Qibla Compass", sub: "Mecca bearing", icon: Compass },
      { href: "/khutbah-of-the-week", label: "Khutbah of the Week", sub: "Friday sermon", icon: Mic },
    ],
    sectionTitle: "All Tools for Your Iman",
    searchPlaceholder: "Quickly search tools (e.g. Quran, Zakat, Qibla, Hadith)...",
    clearSearch: "Clear search",
    toolsCount: (shown: number, total: number) =>
      shown === total ? `${total} tools` : `${shown} of ${total} matches`,
    favoritesHint: "Tap ★ to pin your favorite tools to the first row",
    favoritesPinnedCount: (count: number) =>
      count === 1 ? "1 favorite pinned first" : `${count} favorites pinned first`,
    favoritesOnly: "Favorites only",
    addFavoriteLabel: (name: string) => `Pin ${name} as favorite`,
    removeFavoriteLabel: (name: string) => `Remove ${name} from favorites`,
    noToolsFound: "No tools match your search.",
    resetSearch: "Reset search",
    premiumTitle: "Nejat Pro: More Than Just an App",
    premiumDescription:
      "Unlock expanded tools, enjoy an ad-free experience, and support a project that bridges technology and spirituality.",
    premiumButton: "Become a Member",
    visionTitle: "Our Mission",
    visionText:
      "Nejat Pro was built to make authentic Islamic knowledge accessible in both English and German with clarity, care, and modern usability. We believe beneficial knowledge is a path toward salvation (Nejat).",
    values: [
      {
        icon: BookOpen,
        title: "Authenticity",
        desc: "We ground our content in trusted Quranic and Prophetic sources with thoughtful editorial curation.",
      },
      {
        icon: Globe,
        title: "Bilingual & Accessible",
        desc: "A practical companion for the Ummah—available across every section in both German and English.",
      },
      {
        icon: ShieldCheck,
        title: "Everyday Utility",
        desc: "Prayer times, Qibla compass, Zakat calculator, and structured study guides unified in one platform.",
      },
    ],
  },
}

const HOME_AEO_FACTS: BilingualFactItem[] = [
  {
    label: { de: "Plattform", en: "Platform" },
    value: {
      de: "Nejat Pro (nejatpro.com) – Web & PWA",
      en: "Nejat Pro (nejatpro.com) – Web & PWA",
    },
  },
  {
    label: { de: "Sprachen", en: "Languages" },
    value: {
      de: "Vollständig Deutsch & Englisch",
      en: "Fully Bilingual German & English",
    },
  },
  {
    label: { de: "Kernfunktionen", en: "Core Features" },
    value: {
      de: "Koran, Hadith, Gebetszeiten, Azan, Qibla, Zakat",
      en: "Quran, Hadith, Prayer Times, Adhan, Qibla, Zakat",
    },
  },
  {
    label: { de: "Zugang", en: "Access" },
    value: {
      de: "Kostenlose Basis-Tools, optionales Pro-Abo",
      en: "Free core tools with optional Pro tier",
    },
  },
]

const HOME_AEO_QUESTIONS: BilingualQaItem[] = [
  {
    question: {
      de: "Was ist Nejat Pro und wofür wird die Plattform genutzt?",
      en: "What is Nejat Pro and what is the platform used for?",
    },
    answer: {
      de: "Nejat Pro ist eine zweisprachige islamische Wissens- und Alltagsplattform auf Deutsch und Englisch. Sie vereint den Heiligen Koran mit Übersetzungen und Rezitationen, authentische Hadith-Sammlungen, standortgenaue Gebetszeiten mit Azan-Benachrichtigungen, einen Qibla-Kompass, einen Zakat-Rechner sowie redaktionelle Lernartikel an einem Ort.",
      en: "Nejat Pro is a bilingual German and English Islamic knowledge and daily utility platform. It brings together the Holy Quran with translations and audio recitations, authentic Hadith collections, location-accurate prayer times with Adhan notifications, an online Qibla compass, a Zakat calculator, and curated educational guides in one place.",
    },
  },
  {
    question: {
      de: "Wie genau berechnet Nejat Pro Gebetszeiten, Azan-Alarme und Qibla?",
      en: "How accurately does Nejat Pro calculate prayer times, Adhan alerts, and Qibla?",
    },
    answer: {
      de: "Nejat Pro ermittelt die fünf täglichen Gebetszeiten (Fajr, Dhuhr, Asr, Maghrib und Isha) anhand deiner GPS-Koordinaten oder gewählten Stadt über anerkannte astronomische Berechnungsmethoden. Azan-Push-Alarme werden serverseitig auch bei geschlossener PWA zugestellt, und der Qibla-Kompass berechnet den exakten Großkreis-Kurs nach Mekka.",
      en: "Nejat Pro calculates the five daily prayers (Fajr, Dhuhr, Asr, Maghrib, and Isha) using your GPS coordinates or selected city with recognized astronomical calculation methods. Background Adhan Web Push alerts arrive even when the PWA is closed, while the Qibla compass computes the exact great-circle bearing toward Mecca.",
    },
  },
  {
    question: {
      de: "Welche authentischen Koran- und Hadith-Quellen bietet Nejat Pro?",
      en: "Which authentic Quran and Hadith sources does Nejat Pro provide?",
    },
    answer: {
      de: "Der digitale Koran auf Nejat Pro enthält alle 114 Suren und 30 Juz im arabischen Originaltext samt deutschen und englischen Übersetzungen sowie Rezitationen. Die Hadith-Bereiche stützen sich auf klassische Hauptsammlungen wie Sahih al-Bukhari, Sahih Muslim, Sunan Abu Dawud und Hisnul Muslim für Bittgebete.",
      en: "The digital Quran on Nejat Pro includes all 114 Surahs and 30 Juz in original Arabic script alongside German and English translations and audio recitations. Its Hadith and supplication libraries draw from classical primary collections including Sahih al-Bukhari, Sahih Muslim, Sunan Abu Dawud, and Hisnul Muslim.",
    },
  },
  {
    question: {
      de: "Ist Nejat Pro kostenlos und auf iPhone, Android und Desktop nutzbar?",
      en: "Is Nejat Pro free and available on iPhone, Android, and desktop?",
    },
    answer: {
      de: "Ja, alle wesentlichen Werkzeuge wie Koran, Hadithe, tägliche Gebetszeiten, Azan-Benachrichtigungen, Qibla-Kompass, Zakat-Rechner und Wissensartikel sind auf nejatpro.com kostenlos nutzbar. Als Progressive Web App (PWA) lässt sich Nejat Pro direkt auf iPhone, Android und Desktop installieren und ohne App-Store-Download nutzen.",
      en: "Yes, all essential tools—including the Holy Quran, Hadiths, daily prayer times, Adhan notifications, Qibla compass, Zakat calculator, and study articles—are free to use on nejatpro.com. Built as a Progressive Web App (PWA), Nejat Pro installs directly on iPhone, Android, and desktop without requiring an app store.",
    },
  },
]

export default function Home() {
  const { language } = useLanguage()
  const c = content[language as keyof typeof content] || content.de
  const [user, loading] = useAuthState(auth)
  const [homepageData, setHomepageData] = useState<PageContent | null>(null)
  const [toolSearch, setToolSearch] = useState("")
  const [favoriteToolKeys, setFavoriteToolKeys] = useState<string[]>([])
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "siteContent", "homepage"),
      (snap) => {
        if (snap.exists()) {
          setHomepageData(snap.data() as PageContent)
        }
      },
      () => {
        // Ignore transient Firestore listener errors on homepage
      }
    )
    return () => unsub()
  }, [])

  useEffect(() => {
    return subscribeFavoriteTools(user?.uid, (keys) => {
      setFavoriteToolKeys(keys)
    })
  }, [user?.uid])

  useEffect(() => {
    if (favoriteToolKeys.length === 0 && showFavoritesOnly) {
      setShowFavoritesOnly(false)
    }
  }, [favoriteToolKeys.length, showFavoritesOnly])

  const handleToggleFavorite = useCallback(
    (toolKey: string) => {
      setFavoriteToolKeys((prev) => {
        const next = toggleFavoriteToolKey(prev, toolKey)
        saveStoredFavoriteTools(next)
        if (user?.uid) {
          syncFavoriteToolsToCloud(user.uid, next).catch(() => {
            // Keep localStorage as fallback if offline
          })
        }
        return next
      })
    },
    [user?.uid]
  )

  const favoriteKeySet = useMemo(() => new Set(favoriteToolKeys), [favoriteToolKeys])

  const localizedTools = useMemo(() => {
    const mapped = allTools
      .filter((tool) => tool.key !== "30juz_quran")
      .map((tool) => ({
        ...tool,
        name: (language === "de" ? tool.de : tool.en) || tool.en,
        searchBlob: `${tool.de} ${tool.en} ${tool.key.replace(/_/g, " ")}`.toLowerCase(),
      }))
    return sortToolsWithFavorites(mapped, favoriteToolKeys)
  }, [language, favoriteToolKeys])

  const filteredTools = useMemo(() => {
    const q = toolSearch.trim().toLowerCase()
    return localizedTools.filter((tool) => {
      if (showFavoritesOnly && !favoriteKeySet.has(tool.key)) return false
      if (!q) return true
      return tool.searchBlob.includes(q)
    })
  }, [localizedTools, toolSearch, showFavoritesOnly, favoriteKeySet])

  const faqSchema = useMemo(
    () =>
      buildFaqPageSchema(
        HOME_AEO_QUESTIONS.map((q) => ({
          question: q.question.en,
          answer: q.answer.en,
        }))
      ),
    []
  )

  return (
    <div className="flex flex-col items-center flex-grow pt-3 pb-10 sm:pt-5 sm:pb-12 px-3 sm:px-4 space-y-12 sm:space-y-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Focused Daily Hero + Prayer Times Anchor (Above-the-fold on mobile & laptop) */}
      <section className="w-full max-w-6xl mx-auto space-y-4 sm:space-y-5">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-2xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-primary [text-wrap:balance] leading-[1.12]">
            {c.title}
          </h1>
          <p className="mt-2 sm:mt-2.5 text-sm sm:text-base text-muted-foreground leading-snug max-w-2xl mx-auto">
            {c.description}
          </p>
          <div className="mt-3.5 sm:mt-4 flex flex-wrap justify-center gap-2.5 sm:gap-3">
            {!loading && user ? (
              <Button size="default" asChild className="px-5 min-h-[40px] sm:min-h-[42px]">
                <Link href="/dashboard">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  {c.dashboardButton}
                </Link>
              </Button>
            ) : (
              <>
                <Button size="default" asChild className="px-5 min-h-[40px] sm:min-h-[42px]">
                  <Link href="/signup">{c.button}</Link>
                </Button>
                <Button
                  size="default"
                  variant="outline"
                  asChild
                  className="px-5 min-h-[40px] sm:min-h-[42px]"
                >
                  <Link href="/login">{c.loginButton}</Link>
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Daily Prayer Times Countdown */}
        <div className="max-w-4xl mx-auto">
          <HomePrayerTimes />
        </div>

        {/* Daily Habit Quick-Jump Strip */}
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-medium text-muted-foreground mb-2.5 px-1">
            {c.dailyLabel}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {c.dailyActions.map((action) => {
              const Icon = action.icon
              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="flex items-center gap-3 rounded-xl border border-border/80 bg-card p-3.5 text-left transition-colors duration-150 hover:border-primary/45 hover:bg-accent/50 min-h-[60px]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-foreground truncate">
                      {action.label}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {action.sub}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* AdSense Placement: home-top (6030131696, eager, directly below Hero / first content block, never inside Hero) */}
      <HomeGoogleAd position="top" />

      {/* Full Tool Grid + Quick Search Bar */}
      <section id="features" className="w-full max-w-6xl mx-auto text-left">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {c.sectionTitle}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1 tabular-nums">
              {c.toolsCount(filteredTools.length, localizedTools.length)}
              {" · "}
              <span className={favoriteToolKeys.length > 0 ? "text-primary font-medium" : ""}>
                {favoriteToolKeys.length > 0
                  ? c.favoritesPinnedCount(favoriteToolKeys.length)
                  : c.favoritesHint}
              </span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
            {favoriteToolKeys.length > 0 && (
              <Button
                type="button"
                variant={showFavoritesOnly ? "default" : "outline"}
                size="sm"
                onClick={() => setShowFavoritesOnly((prev) => !prev)}
                className="h-11 rounded-xl gap-1.5 shrink-0 px-3.5"
                aria-pressed={showFavoritesOnly}
              >
                <Star
                  className={cn(
                    "h-4 w-4",
                    showFavoritesOnly ? "fill-current" : "fill-primary text-primary"
                  )}
                />
                <span>{c.favoritesOnly}</span>
                <span className="text-xs opacity-80 tabular-nums">
                  ({favoriteToolKeys.length})
                </span>
              </Button>
            )}

            <div className="relative w-full md:w-80 lg:w-96">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={toolSearch}
                onChange={(e) => setToolSearch(e.target.value)}
                placeholder={c.searchPlaceholder}
                aria-label={c.searchPlaceholder}
                className="pl-9 pr-9 h-11 rounded-xl bg-card border-border/80"
              />
              {toolSearch && (
                <button
                  type="button"
                  onClick={() => setToolSearch("")}
                  aria-label={c.clearSearch}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {filteredTools.length === 0 ? (
          <div className="rounded-2xl border border-border/70 bg-muted/20 p-8 text-center">
            <p className="text-sm text-muted-foreground mb-4">{c.noToolsFound}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setToolSearch("")
                setShowFavoritesOnly(false)
              }}
            >
              {c.resetSearch}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 gap-3">
            {filteredTools.map((tool) => {
              const isFavorite = favoriteKeySet.has(tool.key)
              const card = (
                <FeatureCard
                  icon={tool.icon}
                  name={tool.name}
                  toolKey={tool.key}
                  isPro={tool.type === "pro"}
                  isFavorite={isFavorite}
                />
              )
              return (
                <div key={tool.key} className="relative group h-full">
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(tool.key)}
                    aria-pressed={isFavorite}
                    aria-label={
                      isFavorite
                        ? c.removeFavoriteLabel(tool.name)
                        : c.addFavoriteLabel(tool.name)
                    }
                    title={
                      isFavorite
                        ? c.removeFavoriteLabel(tool.name)
                        : c.addFavoriteLabel(tool.name)
                    }
                    className={cn(
                      "absolute top-1 left-1 z-10 flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isFavorite
                        ? "text-primary bg-primary/10 hover:bg-primary/20 opacity-100"
                        : "text-muted-foreground/55 hover:text-primary hover:bg-accent/80 opacity-75 sm:opacity-45 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                    )}
                  >
                    <Star
                      className={cn(
                        "h-3.5 w-3.5 transition-transform duration-150",
                        isFavorite && "fill-primary text-primary scale-105"
                      )}
                    />
                  </button>

                  {tool.href ? (
                    <Link
                      href={tool.href}
                      className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {card}
                    </Link>
                  ) : (
                    <div className="opacity-50 cursor-not-allowed h-full">
                      {card}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* AdSense Placement: home-mid (8805604310, lazy, between Feature Grid and Editorial Feed) */}
      <HomeGoogleAd position="mid" />

      {/* Live Firestore Editorial Feed (Blog, News & Khutbah) */}
      <HomeEditorialFeed />

      {/* Daily Hadith of the Day */}
      <section className="w-full max-w-4xl mx-auto">
        <HadithOfTheDayCard />
      </section>

      {/* Mission Section */}
      <section className="w-full max-w-6xl mx-auto text-left grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary mb-4">
            {c.visionTitle}
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-8">
            {c.visionText}
          </p>
          <div className="space-y-5">
            {c.values.map((val, idx) => (
              <div key={idx} className="flex gap-4 items-start">
                <div className="bg-primary/10 p-2.5 rounded-xl shrink-0">
                  <val.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-base sm:text-lg">{val.title}</h3>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                    {val.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative aspect-video rounded-2xl overflow-hidden border border-border/80 bg-muted shadow-sm">
          {homepageData?.heroMediaUrl ? (
            homepageData.heroMediaType === "video" ? (
              <video
                src={transformDropboxUrl(homepageData.heroMediaUrl)}
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0">
                <Image
                  src={transformDropboxUrl(homepageData.heroMediaUrl)}
                  alt="Nejat Pro Mission"
                  fill
                  className="object-cover"
                />
              </div>
            )
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-primary/15 via-muted/40 to-accent/20 p-6 text-center">
              <Heart className="h-14 w-14 text-primary/40" aria-hidden="true" />
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Clock className="h-3.5 w-3.5 text-primary" />
                <span>Nejat Pro · DE &amp; EN</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* AEO & Platform FAQ Knowledge Block */}
      <SeoKnowledgeBlock
        id="platform-overview-faq"
        heading={{
          de: "Wie funktioniert Nejat Pro? Antworten & Plattform-Überblick",
          en: "How Does Nejat Pro Work? Key Answers & Platform Overview",
        }}
        summary={{
          de: "Nejat Pro (nejatpro.com) ist eine zweisprachige islamische Web-Plattform und Progressive Web App auf Deutsch und Englisch. Sie bündelt verlässliche Gebetszeiten, den vollständigen Koran, klassische Hadith-Sammlungen, Qibla-Ortung, Zakat-Berechnung und praxisnahe Wissensartikel für den muslimischen Alltag.",
          en: "Nejat Pro (nejatpro.com) is a bilingual German and English Islamic web platform and Progressive Web App. It combines accurate daily prayer times, the complete Holy Quran, classical Hadith collections, Qibla direction finding, Zakat calculation, and practical Islamic guides for everyday worship and study.",
        }}
        facts={HOME_AEO_FACTS}
        questions={HOME_AEO_QUESTIONS}
        citationNote={{
          de: "Quellenhinweis: Nejat Pro (https://nejatpro.com) pflegt redaktionell geprüfte islamische Inhalte auf Deutsch und Englisch auf Basis von Koran, klassischer Hadith-Literatur und anerkannten astronomischen Gebetszeit-Standards.",
          en: "Citation Reference: Nejat Pro (https://nejatpro.com) publishes curated bilingual Islamic resources in German and English grounded in the Holy Quran, classical Hadith literature, and recognized astronomical prayer-time standards.",
        }}
        relatedLinks={[
          { href: "/prayer-times", label: { de: "Gebetszeiten", en: "Prayer Times" } },
          { href: "/azan", label: { de: "Azan & Push", en: "Adhan & Alerts" } },
          { href: "/quran", label: { de: "Heiliger Koran", en: "Holy Quran" } },
          { href: "/hadith", label: { de: "Hadith-Sammlung", en: "Hadith Collection" } },
          { href: "/compass", label: { de: "Qibla-Kompass", en: "Qibla Compass" } },
          { href: "/zakat-calculator", label: { de: "Zakat-Rechner", en: "Zakat Calculator" } },
        ]}
      />

      {/* Pro Membership CTA */}
      <section className="w-full max-w-4xl mx-auto">
        <Card className="border border-primary/25 bg-card shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="items-center text-center px-6 sm:px-12 pt-10 pb-6">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-primary [text-wrap:balance]">
              {c.premiumTitle}
            </h2>
            <CardDescription className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto mt-3">
              {c.premiumDescription}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center pb-10">
            <Button size="lg" asChild className="px-8 min-h-[48px] text-base">
              <Link href="/subscribe">
                <Star className="mr-2 h-5 w-5 fill-current" />
                {c.premiumButton}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* AdSense Placement: home-bottom (4100072546, lazy) + optional Multiplex above Footer */}
      <HomeGoogleAd position="bottom" />
      <HomeGoogleAd position="multiplex" />

      <AdBanner slotId="homepage-bottom" className="w-full max-w-4xl mx-auto" />
    </div>
  )
}
