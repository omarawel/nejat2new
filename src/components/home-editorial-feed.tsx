"use client"

import { Fragment, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRight, BookOpen, Mic, Newspaper } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { HomeGoogleAd } from "@/components/adsense-loader"
import {
  getPublishedPostsOnce,
  type BlogPost,
  type EditorialContentType,
} from "@/lib/blog"
import { CURATED_BLOG_POSTS } from "@/lib/default-blog-posts"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

type FeedFilter = "all" | "blog" | "news" | "khutbah"

interface FeedCardItem {
  id: string
  slug: string
  type: EditorialContentType
  title: string
  excerpt: string
  category?: string | null
  language: "de" | "en"
  publishedAtMs: number
  coverImageUrl?: string | null
  speaker?: string | null
  isCuratedFallback?: boolean
}

const copy = {
  de: {
    heading: "Aktuelles aus Magazin, News & Khutbah",
    subtitle:
      "Frische Beiträge aus unserer Redaktion — direkt aus Blog, News und Khutbah der Woche.",
    viewAll: "Zum Wissensmagazin",
    khutbahLink: "Khutbah der Woche",
    readMore: "Weiterlesen",
    emptyTitle: "Noch keine Beiträge in dieser Kategorie.",
    emptyAction: "Alle Beiträge anzeigen",
    filters: {
      all: "Alle",
      blog: "Blog",
      news: "News",
      khutbah: "Khutbah",
    } as Record<FeedFilter, string>,
    typeLabels: {
      blog: "Blog",
      news: "News",
      faq: "FAQ",
      khutbah: "Khutbah",
    } as Record<EditorialContentType, string>,
  },
  en: {
    heading: "Latest from Journal, News & Khutbah",
    subtitle:
      "Fresh editorial pieces directly from our Blog, News updates, and Weekly Khutbah.",
    viewAll: "Browse Journal",
    khutbahLink: "Khutbah of the Week",
    readMore: "Read article",
    emptyTitle: "No published entries in this category yet.",
    emptyAction: "Show all articles",
    filters: {
      all: "All",
      blog: "Blog",
      news: "News",
      khutbah: "Khutbah",
    } as Record<FeedFilter, string>,
    typeLabels: {
      blog: "Blog",
      news: "News",
      faq: "FAQ",
      khutbah: "Khutbah",
    } as Record<EditorialContentType, string>,
  },
}

function stripHtmlAndMarkdown(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`~\[\]()]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function toTimestampMs(post: BlogPost): number {
  if (post.publishedAt && typeof post.publishedAt.toMillis === "function") {
    return post.publishedAt.toMillis()
  }
  if (post.createdAt && typeof post.createdAt.toMillis === "function") {
    return post.createdAt.toMillis()
  }
  return Date.now()
}

function FeedImage({
  src,
  alt,
  type,
}: {
  src?: string | null
  alt: string
  type: EditorialContentType
}) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    const FallbackIcon =
      type === "khutbah" ? Mic : type === "news" ? Newspaper : BookOpen
    return (
      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border/60 bg-gradient-to-br from-primary/10 via-muted/40 to-background flex items-center justify-center">
        <FallbackIcon className="h-9 w-9 text-primary/35" aria-hidden="true" />
      </div>
    )
  }

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border/60 bg-muted">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
      />
    </div>
  )
}

export function HomeEditorialFeed() {
  const { language } = useLanguage()
  const c = copy[language] || copy.en

  const [livePosts, setLivePosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState<FeedFilter>("all")

  useEffect(() => {
    let active = true
    getPublishedPostsOnce()
      .then((posts) => {
        if (!active) return
        setLivePosts(posts)
        setLoading(false)
      })
      .catch(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const mergedItems = useMemo<FeedCardItem[]>(() => {
    const liveMapped: FeedCardItem[] = livePosts
      .filter((p) => p.slug && p.title)
      .map((p) => {
        const type: EditorialContentType = p.type || "blog"
        const rawBody = p.excerpt || stripHtmlAndMarkdown(p.body || p.content || "")
        const excerpt =
          rawBody.length > 155 ? `${rawBody.slice(0, 152).trim()}...` : rawBody
        return {
          id: p.id || p.slug,
          slug: p.slug,
          type,
          title: p.title,
          excerpt,
          category: p.category || null,
          language: p.language === "en" ? "en" : "de",
          publishedAtMs: toTimestampMs(p),
          coverImageUrl: p.coverImageUrl || p.imageUrl || null,
          speaker: p.speaker || null,
        }
      })

    // Prioritize articles in the user's current UI language, then newest first
    liveMapped.sort((a, b) => {
      const aMatch = a.language === language ? 1 : 0
      const bMatch = b.language === language ? 1 : 0
      if (aMatch !== bMatch) return bMatch - aMatch
      return b.publishedAtMs - a.publishedAtMs
    })

    const existingSlugs = new Set(liveMapped.map((item) => item.slug))
    const curatedFallback: FeedCardItem[] = CURATED_BLOG_POSTS.filter(
      (post) => !existingSlugs.has(post.slug)
    ).map((post) => ({
      id: `curated-${post.id}`,
      slug: post.slug,
      type: "blog",
      title: post.title[language] || post.title.de,
      excerpt: post.excerpt[language] || post.excerpt.de,
      category: post.category[language] || post.category.de,
      language,
      publishedAtMs: new Date(post.publishedAt).getTime(),
      coverImageUrl: null,
      isCuratedFallback: true,
    }))

    return [...liveMapped, ...curatedFallback]
  }, [livePosts, language])

  const visibleItems = useMemo(() => {
    const filtered =
      activeFilter === "all"
        ? mergedItems
        : mergedItems.filter((item) => item.type === activeFilter)
    return filtered.slice(0, 6)
  }, [mergedItems, activeFilter])

  const formatDate = (ms: number) => {
    if (!ms || Number.isNaN(ms)) return ""
    return new Date(ms).toLocaleDateString(language === "de" ? "de-DE" : "en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  return (
    <section className="w-full max-w-6xl mx-auto text-left">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {c.heading}
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground mt-1.5 max-w-2xl">
            {c.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="whitespace-nowrap">
            <Link href="/khutbah-of-the-week">
              <Mic className="mr-1.5 h-3.5 w-3.5" />
              {c.khutbahLink}
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="whitespace-nowrap">
            <Link href="/blog">
              {c.viewAll}
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label={language === "de" ? "Beitragsfilter" : "Article filter"}
        className="inline-flex items-center gap-1 p-1 rounded-xl bg-muted/70 border border-border/60 mb-6"
      >
        {(["all", "blog", "news", "khutbah"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeFilter === tab}
            onClick={() => setActiveFilter(tab)}
            className={cn(
              "px-3.5 py-1.5 min-h-[36px] text-xs sm:text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              activeFilter === tab
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {c.filters[tab]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[0, 1, 2].map((idx) => (
            <Card key={idx} className="overflow-hidden rounded-2xl border-border/70">
              <Skeleton className="aspect-[16/9] w-full rounded-none" />
              <CardHeader className="space-y-2">
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-5 w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-12 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-border/70 bg-muted/20 p-8 text-center">
          <p className="text-sm text-muted-foreground mb-4">{c.emptyTitle}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setActiveFilter("all")}
          >
            {c.emptyAction}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleItems.map((item, idx) => (
            <Fragment key={item.id}>
              <Card
                className="group flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-colors duration-150 hover:border-primary/40"
              >
                <Link href={`/blog/${item.slug}`} className="block">
                  <FeedImage
                    src={item.coverImageUrl}
                    alt={item.title}
                    type={item.type}
                  />
                </Link>
                <CardHeader className="pb-2 pt-4">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted-foreground mb-1.5">
                    <span className="font-medium text-primary">
                      {c.typeLabels[item.type]}
                    </span>
                    {item.category &&
                      item.category.toLowerCase() !== item.type.toLowerCase() && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.category}</span>
                        </>
                      )}
                    {item.publishedAtMs > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatDate(item.publishedAtMs)}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="uppercase">{item.language}</span>
                  </div>
                  <CardTitle className="text-base sm:text-lg leading-snug line-clamp-2" dir="auto">
                    <Link
                      href={`/blog/${item.slug}`}
                      className="hover:text-primary transition-colors duration-150"
                    >
                      {item.title}
                    </Link>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow pt-0 pb-3">
                  <p
                    className="text-sm text-muted-foreground leading-relaxed line-clamp-3"
                    dir="auto"
                  >
                    {item.excerpt}
                  </p>
                </CardContent>
                <CardFooter className="pt-0 pb-4">
                  <Link
                    href={`/blog/${item.slug}`}
                    className="inline-flex items-center text-sm font-medium text-primary hover:underline underline-offset-4"
                  >
                    {c.readMore}
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Link>
                </CardFooter>
              </Card>
              {/* AdSense Placement: home-in-feed (3985144599, fluid native card after 3rd editorial item) */}
              {visibleItems.length > 3 && idx === 2 && (
                <div className="col-span-full my-1">
                  <HomeGoogleAd position="in-feed" />
                </div>
              )}
            </Fragment>
          ))}
        </div>
      )}
    </section>
  )
}
