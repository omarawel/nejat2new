"use client"

import { getPublishedPostsOnce, type BlogPost, type EditorialContentType } from '@/lib/blog';
import { CURATED_BLOG_POSTS, type CuratedBlogPost } from '@/lib/default-blog-posts';
import { useLanguage } from '@/components/language-provider';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, User, Clock, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { de as deLocale, enUS } from 'date-fns/locale';
import { useState, useEffect, useMemo, Fragment } from 'react';
import { BlogListGoogleAd } from '@/components/adsense-loader';

const uiText = {
  de: {
    title: 'Nejat Blog & Wissensmagazin',
    subtitle: 'Fundierte Artikel zu Koran, Sunnah, News, FAQ und Khutbah für den Alltag.',
    readMore: 'Beitrag lesen',
    minRead: 'Min. Lesezeit',
    editorialTag: 'Redaktion',
    communityTag: 'Blog',
    allFilter: 'Alle',
    typeLabels: {
      blog: 'Blog',
      news: 'News',
      faq: 'FAQ',
      khutbah: 'Khutbah',
    } as Record<EditorialContentType, string>,
  },
  en: {
    title: 'Nejat Blog & Knowledge Journal',
    subtitle: 'In-depth articles on the Quran, Sunnah, news, FAQs, and weekly Khutbahs for everyday life.',
    readMore: 'Read Article',
    minRead: 'min read',
    editorialTag: 'Editorial',
    communityTag: 'Blog',
    allFilter: 'All',
    typeLabels: {
      blog: 'Blog',
      news: 'News',
      faq: 'FAQ',
      khutbah: 'Khutbah',
    } as Record<EditorialContentType, string>,
  },
};

type UnifiedCardPost = {
  id: string;
  slug: string;
  type: EditorialContentType;
  title: string;
  excerpt: string;
  author: string;
  date: Date;
  category: string;
  readingTimeMinutes: number;
  language?: 'de' | 'en';
  coverImageUrl?: string | null;
};

export default function BlogPageClient() {
  const { language } = useLanguage();
  const c = uiText[language] || uiText.de;
  const dateLocale = language === 'de' ? deLocale : enUS;
  const [firestorePosts, setFirestorePosts] = useState<BlogPost[]>([]);
  const [activeType, setActiveType] = useState<'all' | EditorialContentType>('all');

  useEffect(() => {
    getPublishedPostsOnce()
      .then((data) => {
        if (data && data.length > 0) {
          setFirestorePosts(data);
        }
      })
      .catch((err) => {
        console.error('Error fetching published blog posts:', err);
      });
  }, []);

  const allPosts: UnifiedCardPost[] = useMemo(() => {
    const firestoreSlugs = new Set(firestorePosts.map((p) => p.slug));

    const dynamicCards: UnifiedCardPost[] = firestorePosts.map((post) => {
      const sourceText = post.body || post.content || '';
      const plainText = sourceText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const words = plainText ? plainText.split(' ').length : 100;
      const postType: EditorialContentType = post.type || 'blog';
      return {
        id: post.id || post.slug,
        slug: post.slug,
        type: postType,
        title: post.title,
        excerpt:
          post.excerpt && post.excerpt.trim()
            ? post.excerpt
            : plainText.length > 180
              ? `${plainText.slice(0, 177)}...`
              : plainText,
        author: post.author || 'Nejat Pro',
        date: post.publishedAt?.toDate?.() || (post.createdAt ? post.createdAt.toDate() : new Date()),
        category: post.category || c.typeLabels[postType],
        readingTimeMinutes: Math.max(2, Math.round(words / 180)),
        language: post.language,
        coverImageUrl: post.coverImageUrl || post.imageUrl || null,
      };
    });

    const curatedCards: UnifiedCardPost[] = CURATED_BLOG_POSTS
      .filter((p) => !firestoreSlugs.has(p.slug))
      .map((post: CuratedBlogPost) => ({
        id: post.id,
        slug: post.slug,
        type: 'blog' as EditorialContentType,
        title: post.title[language] || post.title.de,
        excerpt: post.excerpt[language] || post.excerpt.de,
        author: post.author,
        date: new Date(post.publishedAt),
        category: post.category[language] || post.category.de,
        readingTimeMinutes: post.readingTimeMinutes,
      }));

    return [...dynamicCards, ...curatedCards];
  }, [firestorePosts, language, c.typeLabels]);

  const posts = useMemo(() => {
    if (activeType === 'all') return allPosts;
    return allPosts.filter((p) => p.type === activeType);
  }, [allPosts, activeType]);

  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 max-w-6xl">
      <header className="text-center mb-4 sm:mb-6">
        <p className="text-primary font-medium text-sm mb-3">{c.editorialTag}</p>
        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-muted-foreground mt-3 text-lg max-w-2xl mx-auto">
          {c.subtitle}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {(['all', 'blog', 'news', 'faq', 'khutbah'] as const).map((t) => (
            <Button
              key={t}
              size="sm"
              variant={activeType === t ? 'default' : 'outline'}
              onClick={() => setActiveType(t)}
            >
              {t === 'all' ? c.allFilter : c.typeLabels[t]}
            </Button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {posts.map((post, idx) => (
          <Fragment key={post.id}>
            <Card className="flex flex-col overflow-hidden border-border/70 hover:border-primary/40 transition-colors">
              {post.coverImageUrl && (
                <div className="aspect-video w-full overflow-hidden bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.coverImageUrl}
                    alt={post.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
              )}
              <CardHeader>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant="secondary">{post.category}</Badge>
                    {post.type !== 'blog' && (
                      <Badge variant="outline">{c.typeLabels[post.type]}</Badge>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground flex items-center gap-1 shrink-0">
                    <Clock className="h-3.5 w-3.5" />
                    {post.readingTimeMinutes} {c.minRead}
                  </span>
                </div>
                <CardTitle className="leading-snug text-xl" dir="auto">
                  <Link href={`/blog/${post.slug}`} className="hover:text-primary transition-colors">
                    {post.title}
                  </Link>
                </CardTitle>
                <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-4 pt-2">
                  <div className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" />
                    <span>{post.author}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{format(post.date, 'PP', { locale: dateLocale })}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-muted-foreground text-sm leading-relaxed" dir="auto">
                  {post.excerpt}
                </p>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full" variant="outline">
                  <Link href={`/blog/${post.slug}`}>
                    {c.readMore}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
            {posts.length > 3 && idx === 2 && (
              <BlogListGoogleAd index={1} variant={activeType === 'news' ? 'news' : 'blog'} />
            )}
            {activeType !== 'news' && posts.length > 6 && idx === 5 && (
              <BlogListGoogleAd index={2} variant="blog" />
            )}
            {activeType !== 'news' && posts.length > 10 && idx === 9 && (
              <BlogListGoogleAd index={3} variant="blog" />
            )}
          </Fragment>
        ))}
      </div>
      {posts.length > 0 && posts.length <= 3 && (
        <BlogListGoogleAd index={1} variant={activeType === 'news' ? 'news' : 'blog'} />
      )}
    </div>
  );
}
