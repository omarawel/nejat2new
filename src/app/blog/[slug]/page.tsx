
"use client"

import { getBlogPostBySlug, getPublishedPostsOnce, type BlogPost } from '@/lib/blog';
import { notFound, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Calendar, User, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import type { Metadata } from 'next';

// This function dynamically generates metadata for each blog post page.
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = await getBlogPostBySlug(params.slug);

  if (!post) {
    return {
      title: 'Post Not Found',
      description: 'The blog post you are looking for could not be found.',
    };
  }

  // Truncate content for meta description
  const description = post.content.length > 155
    ? post.content.substring(0, 152) + '...'
    : post.content;

  return {
    title: post.title,
    description: description,
    openGraph: {
      title: post.title,
      description: description,
      url: `https://nejatpro.com/blog/${post.slug}`,
      type: 'article',
      publishedTime: post.createdAt.toDate().toISOString(),
      authors: [post.author],
      images: post.imageUrl ? [{ url: post.imageUrl }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: description,
      images: post.imageUrl ? [post.imageUrl] : [],
    },
  };
}


export default function BlogPostPage() {
    const params = useParams();
    const slug = typeof params.slug === 'string' ? params.slug : '';
    const [post, setPost] = useState<BlogPost | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (slug) {
            getBlogPostBySlug(slug).then(data => {
                if (data) {
                    setPost(data);
                } else {
                    // Handle not found case
                }
                setLoading(false);
            }).catch(err => {
                console.error(err);
                setLoading(false);
            });
        }
    }, [slug]);

    if (loading) {
        return (
            <div className="flex-grow flex items-center justify-center p-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        )
    }

    if (!post) {
        notFound();
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <article className="prose dark:prose-invert max-w-3xl mx-auto">
                <Button asChild variant="ghost" className="mb-8 -ml-4">
                    <Link href="/blog">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Blog
                    </Link>
                </Button>
                
                <header>
                    <h1 className="mb-2 text-4xl font-bold">{post.title}</h1>
                    <div className="text-muted-foreground flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1.5"><User className="h-4 w-4" />{post.author}</div>
                        <div className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />{format(post.createdAt.toDate(), 'PPP')}</div>
                    </div>
                </header>

                {post.imageUrl && (
                    <div className="relative my-8 h-80 w-full">
                        <Image src={post.imageUrl} alt={post.title} fill className="object-cover rounded-lg" data-ai-hint="blog post header"/>
                    </div>
                )}
                
                <div className="mt-8 text-lg" dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br />') }} />
            </article>
        </div>
    );
}
