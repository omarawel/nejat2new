"use client"

import { getPublishedPostsOnce, type BlogPost } from '@/lib/blog';
import { CURATED_BLOG_POSTS, type CuratedBlogPost } from '@/lib/default-blog-posts';
import { useLanguage } from '@/components/language-provider';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, User, Clock, ArrowRight, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { de as deLocale, enUS } from 'date-fns/locale';
import { useState, useEffect, useMemo } from 'react';

const uiText = {
  de: {
    title: 'Nejat Blog & Wissensmagazin',
    subtitle: 'Fundierte Artikel zu Koran, Sunnah, Spiritualität und islamischer Ethik im Alltag.',
    readMore: 'Artikel lesen',
    minRead: 'Min. Lesezeit',
    editorialTag: 'Redaktion',
    communityTag: 'Beitrag',
  },
  en: {
    title: 'Nejat Blog & Knowledge Journal',
    subtitle: 'In-depth articles on the Quran, Sunnah, spirituality, and Islamic ethics for everyday life.',
    readMore: 'Read Article',
    minRead: 'min read',
    editorialTag: 'Editorial',
    communityTag: 'Article',
  },
};

type UnifiedCardPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  date: Date;
  category: string;
  readingTimeMinutes: number;
};

export default function BlogPageClient() {
  const { language } = useLanguage();
  const c = uiText[language] || uiText.de;
  const dateLocale = language === 'de' ? deLocale : enUS;
  const [firestorePosts, setFirestorePosts] = useState<BlogPost[]>([]);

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

  const posts: UnifiedCardPost[] = useMemo(() => {
    const firestoreSlugs = new Set(firestorePosts.map((p) => p.slug));

    const dynamicCards: UnifiedCardPost[] = firestorePosts.map((post) => {
      const plainText = post.content.replace(/\s+/g, ' ').trim();
      const words = plainText ? plainText.split(' ').length : 100;
      return {
        id: post.id || post.slug,
        slug: post.slug,
        title: post.title,
        excerpt: plainText.length > 180 ? `${plainText.slice(0, 177)}...` : plainText,
        author: post.author || 'Nejat Pro',
        date: post.createdAt ? post.createdAt.toDate() : new Date(),
        category: c.communityTag,
        readingTimeMinutes: Math.max(2, Math.round(words / 180)),
      };
    });

    const curatedCards: UnifiedCardPost[] = CURATED_BLOG_POSTS
      .filter((p) => !firestoreSlugs.has(p.slug))
      .map((post: CuratedBlogPost) => ({
        id: post.id,
        slug: post.slug,
        title: post.title[language] || post.title.de,
        excerpt: post.excerpt[language] || post.excerpt.de,
        author: post.author,
        date: new Date(post.publishedAt),
        category: post.category[language] || post.category.de,
        readingTimeMinutes: post.readingTimeMinutes,
      }));

    return [...dynamicCards, ...curatedCards];
  }, [firestorePosts, language, c.communityTag]);

  return (
    <div className="container mx-auto px-4 py-10 max-w-6xl">
      <header className="text-center mb-12">
        <div className="inline-flex items-center gap-2 text-primary font-medium text-sm mb-3">
          <BookOpen className="h-4 w-4" />
          <span>{c.editorialTag}</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-muted-foreground mt-3 text-lg max-w-2xl mx-auto">
          {c.subtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {posts.map((post) => (
          <Card key={post.id} className="flex flex-col border-border/70 hover:border-primary/40 transition-colors">
            <CardHeader>
              <div className="flex items-center justify-between gap-2 mb-2">
                <Badge variant="secondary">{post.category}</Badge>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {post.readingTimeMinutes} {c.minRead}
                </span>
              </div>
              <CardTitle className="leading-snug text-xl">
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
              <p className="text-muted-foreground text-sm leading-relaxed">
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
        ))}
      </div>
    </div>
  );
}
