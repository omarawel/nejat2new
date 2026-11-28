"use client"

import { getBlogPostBySlug, type BlogPost } from '@/lib/blog';
import { type CuratedBlogPost } from '@/lib/default-blog-posts';
import { useLanguage } from '@/components/language-provider';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { ArrowLeft, Calendar, User, Loader2, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { de as deLocale, enUS } from 'date-fns/locale';
import Image from 'next/image';
import { useState, useEffect } from 'react';

const uiText = {
  de: {
    backToBlog: 'Zurück zum Blog',
    minRead: 'Min. Lesezeit',
    exploreMore: 'Weitere Themen auf Nejat Pro entdecken',
    quranLink: 'Heiligen Koran lesen',
    hadithLink: 'Hadith-Sammlung',
    prayerLink: 'Gebetszeiten',
  },
  en: {
    backToBlog: 'Back to Blog',
    minRead: 'min read',
    exploreMore: 'Explore more on Nejat Pro',
    quranLink: 'Read Holy Quran',
    hadithLink: 'Hadith Collection',
    prayerLink: 'Prayer Times',
  },
};

export default function BlogPostClientPage({
  slug,
  curatedPost,
}: {
  slug: string;
  curatedPost?: CuratedBlogPost | null;
}) {
  const { language } = useLanguage();
  const c = uiText[language] || uiText.de;
  const dateLocale = language === 'de' ? deLocale : enUS;

  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(!curatedPost);

  useEffect(() => {
    if (!slug) return;
    getBlogPostBySlug(slug)
      .then((data) => {
        if (data) {
          setPost(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [slug]);

  if (loading && !curatedPost) {
    return (
      <div className="flex-grow flex items-center justify-center p-8">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // Prefer Firestore post if an admin explicitly created one with the same slug, otherwise render curated bilingual article
  if (post) {
    const paragraphs = post.content.split(/\n{2,}/).filter(Boolean);
    return (
      <div className="container mx-auto px-4 py-10">
        <article className="max-w-3xl mx-auto">
          <Button asChild variant="ghost" className="mb-8 -ml-4">
            <Link href="/blog">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {c.backToBlog}
            </Link>
          </Button>

          <header className="mb-8">
            <h1 className="mb-4 text-3xl md:text-4xl font-bold tracking-tight text-primary">{post.title}</h1>
            <div className="text-muted-foreground flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <User className="h-4 w-4" />
                <span>{post.author}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                <span>{format(post.createdAt.toDate(), 'PPP', { locale: dateLocale })}</span>
              </div>
            </div>
          </header>

          {post.imageUrl && (
            <div className="relative my-8 h-80 w-full">
              <Image src={post.imageUrl} alt={post.title} fill className="object-cover rounded-lg" />
            </div>
          )}

          <div className="space-y-5 text-base md:text-lg leading-relaxed text-foreground/90">
            {paragraphs.map((para, idx) => (
              <p key={idx} className="whitespace-pre-line">{para}</p>
            ))}
          </div>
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
    <div className="container mx-auto px-4 py-10">
      <article className="max-w-3xl mx-auto">
        <Button asChild variant="ghost" className="mb-8 -ml-4">
          <Link href="/blog">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {c.backToBlog}
          </Link>
        </Button>

        <header className="mb-10 pb-6 border-b">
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
            <section key={sIdx} className="space-y-4">
              {section.heading && (
                <h2 className="text-2xl font-bold text-foreground pt-2">{section.heading}</h2>
              )}
              {section.paragraphs.map((paragraph, pIdx) => (
                <p key={pIdx}>{paragraph}</p>
              ))}
            </section>
          ))}
        </div>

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
