"use client"

import { getBlogPostBySlug, type BlogPost, type EditorialContentType } from '@/lib/blog';
import { type CuratedBlogPost } from '@/lib/default-blog-posts';
import { useLanguage } from '@/components/language-provider';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Calendar, User, Loader2, Clock, BookOpen, Languages } from 'lucide-react';
import { format } from 'date-fns';
import { de as deLocale, enUS } from 'date-fns/locale';
import { useState, useEffect } from 'react';
import { BlogInArticleGoogleAd, BlogEndGoogleAd } from '@/components/adsense-loader';

/**
 * Safely splits sanitized article HTML right after the Nth closing </p> tag
 * so an In-Article AdSense unit can sit naturally after the opening paragraphs.
 */
function splitHtmlAfterParagraphs(html: string, afterCount = 2): [string, string | null] {
  const regex = /<\/p>/gi;
  let match: RegExpExecArray | null;
  let count = 0;
  let splitIndex = -1;
  let totalParagraphs = 0;

  while ((match = regex.exec(html)) !== null) {
    totalParagraphs += 1;
    count += 1;
    if (count === afterCount) {
      splitIndex = match.index + match[0].length;
    }
  }

  // Only split when the article has at least 3 paragraphs (avoids placing two ads back-to-back)
  if (totalParagraphs >= afterCount + 1 && splitIndex > 0) {
    const first = html.slice(0, splitIndex);
    const rest = html.slice(splitIndex).trim();
    if (rest.length > 0) {
      return [first, rest];
    }
  }

  return [html, null];
}

export interface ServerRenderedPostDTO {
  id: string;
  type: EditorialContentType;
  slug: string;
  title: string;
  excerpt: string;
  safeHtml: string;
  author: string;
  speaker?: string | null;
  coverImageUrl?: string | null;
  category?: string | null;
  tags: string[];
  language: 'de' | 'en';
  sources: string[];
  seoTitle?: string | null;
  metaDescription?: string | null;
  publishedAt: string;
  translationLink?: { slug: string; language: 'de' | 'en'; title: string } | null;
}

const uiText = {
  de: {
    backToBlog: 'Zurück zum Blog',
    minRead: 'Min. Lesezeit',
    sourcesTitle: 'Quellen & Referenzen',
    translationLabel: 'Auch verfügbar auf',
    exploreMore: 'Weitere Themen auf Nejat Pro entdecken',
    quranLink: 'Heiligen Koran lesen',
    hadithLink: 'Hadith-Sammlung',
    prayerLink: 'Gebetszeiten',
    speakerLabel: 'Redner',
    typeLabels: {
      blog: 'Blog',
      news: 'News',
      faq: 'FAQ',
      khutbah: 'Khutbah',
    } as Record<EditorialContentType, string>,
  },
  en: {
    backToBlog: 'Back to Blog',
    minRead: 'min read',
    sourcesTitle: 'Sources & References',
    translationLabel: 'Also available in',
    exploreMore: 'Explore more on Nejat Pro',
    quranLink: 'Read Holy Quran',
    hadithLink: 'Hadith Collection',
    prayerLink: 'Prayer Times',
    speakerLabel: 'Speaker',
    typeLabels: {
      blog: 'Blog',
      news: 'News',
      faq: 'FAQ',
      khutbah: 'Khutbah',
    } as Record<EditorialContentType, string>,
  },
};

export default function BlogPostClientPage({
  slug,
  curatedPost,
  serverPost,
}: {
  slug: string;
  curatedPost?: CuratedBlogPost | null;
  serverPost?: ServerRenderedPostDTO | null;
}) {
  const { language } = useLanguage();
  const c = uiText[language] || uiText.de;
  const dateLocale = language === 'de' ? deLocale : enUS;

  const [clientPost, setClientPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(!curatedPost && !serverPost);

  useEffect(() => {
    if (serverPost) {
      setLoading(false);
      return;
    }
    if (!slug) return;
    getBlogPostBySlug(slug)
      .then((data) => {
        if (data) {
          setClientPost(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [slug, serverPost]);

  if (loading && !curatedPost && !serverPost) {
    return (
      <div className="flex-grow flex items-center justify-center p-8">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // Server-rendered Firestore/API post with pre-sanitized Markdown/HTML + Arabic/RTL + sources
  if (serverPost) {
    const publishedDate = new Date(serverPost.publishedAt);
    return (
      <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10">
        <article className="max-w-3xl mx-auto">
          <header className="mb-4 sm:mb-6 pb-6 border-b">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Badge variant="secondary">{serverPost.category || c.typeLabels[serverPost.type]}</Badge>
              {serverPost.type !== 'blog' && (
                <Badge variant="outline">{c.typeLabels[serverPost.type]}</Badge>
              )}
              <Badge variant="outline" className="uppercase font-mono text-[11px]">
                {serverPost.language}
              </Badge>
              {serverPost.translationLink && (
                <Link
                  href={`/blog/${serverPost.translationLink.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline ml-auto"
                >
                  <Languages className="h-3.5 w-3.5" />
                  {c.translationLabel} {serverPost.translationLink.language === 'de' ? 'Deutsch' : 'English'}
                </Link>
              )}
            </div>

            <h1 className="mb-4 text-3xl md:text-4xl font-bold tracking-tight text-primary leading-tight" dir="auto">
              {serverPost.title}
            </h1>

            <div className="text-muted-foreground flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <User className="h-4 w-4" />
                <span>
                  {serverPost.speaker ? `${c.speakerLabel}: ${serverPost.speaker}` : serverPost.author}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                <span>{format(publishedDate, 'PPP', { locale: dateLocale })}</span>
              </div>
            </div>
          </header>

          {serverPost.coverImageUrl && (
            <div className="relative my-8 overflow-hidden rounded-lg border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={serverPost.coverImageUrl}
                alt={serverPost.title}
                className="w-full max-h-[460px] object-cover"
              />
            </div>
          )}

          {(() => {
            const [firstHtml, restHtml] = splitHtmlAfterParagraphs(serverPost.safeHtml, 2);
            const proseClass =
              "space-y-4 text-base md:text-lg leading-relaxed text-foreground/90 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:pt-4 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:pt-4 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:pt-3 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-1.5 [&_blockquote]:border-l-4 [&_blockquote]:border-primary/40 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted-foreground [&_a]:text-primary [&_a]:underline [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-sm [&_img]:rounded-lg [&_img]:my-4";
            return (
              <>
                <div
                  dir="auto"
                  className={proseClass}
                  dangerouslySetInnerHTML={{ __html: firstHtml }}
                />
                {restHtml && (
                  <>
                    {/* AdSense Placement: blog-in-article or news (after first paragraphs) */}
                    <BlogInArticleGoogleAd variant={serverPost.type === 'news' ? 'news' : 'blog'} />
                    <div
                      dir="auto"
                      className={proseClass}
                      dangerouslySetInnerHTML={{ __html: restHtml }}
                    />
                  </>
                )}
              </>
            );
          })()}

          {/* AdSense Placement: blog-end (end of article before Related/Footer) */}
          <BlogEndGoogleAd />

          {serverPost.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {serverPost.tags.map((tag) => (
                <Badge key={tag} variant="outline">#{tag}</Badge>
              ))}
            </div>
          )}

          {serverPost.sources.length > 0 && (
            <section className="mt-10 rounded-xl border border-border/80 bg-muted/30 p-5">
              <h2 className="text-base font-semibold flex items-center gap-2 mb-3">
                <BookOpen className="h-4 w-4 text-primary" />
                {c.sourcesTitle}
              </h2>
              <ul className="list-disc list-inside space-y-1.5 text-sm text-muted-foreground">
                {serverPost.sources.map((src, idx) => (
                  <li key={idx} dir="auto">{src}</li>
                ))}
              </ul>
            </section>
          )}

          <aside className="mt-12 pt-8 border-t">
            <p className="font-semibold mb-4">{c.exploreMore}</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline" size="sm">
                <Link href="/quran">{c.quranLink}</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/hadith">{c.hadithLink}</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/prayer-times">{c.prayerLink}</Link>
              </Button>
            </div>
          </aside>
        </article>
      </div>
    );
  }

  // Fallback for client-fetched Firestore posts (plain text safe rendering)
  if (clientPost) {
    const rawBody = clientPost.body || clientPost.content || '';
    const paragraphs = rawBody.split(/\n{2,}/).filter(Boolean);
    return (
      <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10">
        <article className="max-w-3xl mx-auto">
          <header className="mb-4 sm:mb-6">
            <div className="flex items-center gap-2 mb-3">
              {clientPost.category && <Badge variant="secondary">{clientPost.category}</Badge>}
              {clientPost.type && clientPost.type !== 'blog' && (
                <Badge variant="outline">{c.typeLabels[clientPost.type]}</Badge>
              )}
            </div>
            <h1 className="mb-4 text-3xl md:text-4xl font-bold tracking-tight text-primary" dir="auto">
              {clientPost.title}
            </h1>
            <div className="text-muted-foreground flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <User className="h-4 w-4" />
                <span>{clientPost.author}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                <span>{format(clientPost.createdAt.toDate(), 'PPP', { locale: dateLocale })}</span>
              </div>
            </div>
          </header>

          {(clientPost.coverImageUrl || clientPost.imageUrl) && (
            <div className="relative my-8 overflow-hidden rounded-lg border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={clientPost.coverImageUrl || clientPost.imageUrl}
                alt={clientPost.title}
                className="w-full max-h-[460px] object-cover"
              />
            </div>
          )}

          <div className="space-y-5 text-base md:text-lg leading-relaxed text-foreground/90">
            {paragraphs.map((para, idx) => (
              <div key={idx}>
                <p dir="auto" className="whitespace-pre-line">{para}</p>
                {/* AdSense Placement: blog-in-article or news (after first paragraphs) */}
                {paragraphs.length >= 3 && idx === 1 && (
                  <BlogInArticleGoogleAd variant={clientPost.type === 'news' ? 'news' : 'blog'} />
                )}
              </div>
            ))}
          </div>
          {/* AdSense Placement: blog-end (end of article before Related/Footer) */}
          <BlogEndGoogleAd />

          {Array.isArray(clientPost.sources) && clientPost.sources.length > 0 && (
            <section className="mt-10 rounded-xl border border-border/80 bg-muted/30 p-5">
              <h2 className="text-base font-semibold flex items-center gap-2 mb-3">
                <BookOpen className="h-4 w-4 text-primary" />
                {c.sourcesTitle}
              </h2>
              <ul className="list-disc list-inside space-y-1.5 text-sm text-muted-foreground">
                {clientPost.sources.map((src, idx) => (
                  <li key={idx} dir="auto">{src}</li>
                ))}
              </ul>
            </section>
          )}
        </article>
      </div>
    );
  }

  if (!curatedPost) {
    notFound();
  }

  const title = curatedPost.title[language] || curatedPost.title.de;
  const category = curatedPost.category[language] || curatedPost.category.de;
  const sections = curatedPost.sections[language] || curatedPost.sections.de;
  const publishedDate = new Date(curatedPost.publishedAt);

  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10">
      <article className="max-w-3xl mx-auto">
        <header className="mb-4 sm:mb-6 pb-6 border-b">
          <div className="flex items-center gap-3 mb-4">
            <Badge variant="secondary">{category}</Badge>
            <span className="text-sm text-muted-foreground flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {curatedPost.readingTimeMinutes} {c.minRead}
            </span>
          </div>
          <h1 className="mb-4 text-3xl md:text-4xl font-bold tracking-tight text-primary leading-tight">
            {title}
          </h1>
          <div className="text-muted-foreground flex flex-wrap items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5">
              <User className="h-4 w-4" />
              <span>{curatedPost.author}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              <span>{format(publishedDate, 'PPP', { locale: dateLocale })}</span>
            </div>
          </div>
        </header>

        <div className="space-y-8 text-base md:text-lg leading-relaxed text-foreground/90">
          {sections.map((section, sIdx) => (
            <div key={sIdx}>
              <section className="space-y-4">
                {section.heading && (
                  <h2 className="text-2xl font-bold text-foreground pt-2">{section.heading}</h2>
                )}
                {section.paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}
              </section>
              {/* AdSense Placement: blog-in-article (after first section) */}
              {sections.length > 1 && sIdx === 0 && <BlogInArticleGoogleAd />}
            </div>
          ))}
        </div>
        {/* AdSense Placement: blog-end (end of article before Related/Footer) */}
        <BlogEndGoogleAd />

        <aside className="mt-12 pt-8 border-t">
          <p className="font-semibold mb-4">{c.exploreMore}</p>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline" size="sm">
              <Link href="/quran">{c.quranLink}</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/hadith">{c.hadithLink}</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/prayer-times">{c.prayerLink}</Link>
            </Button>
          </div>
        </aside>
      </article>
    </div>
  );
}
