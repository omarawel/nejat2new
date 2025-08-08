
import { getBlogPostBySlug, getPublishedPostsOnce } from '@/lib/blog';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import { format } from 'date-fns';
import Image from 'next/image';

type Props = {
    params: { slug: string };
};

export async function generateStaticParams() {
    const posts = await getPublishedPostsOnce();
    return posts.map(post => ({
        slug: post.slug,
    }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const post = await getBlogPostBySlug(params.slug);
    if (!post) {
        return {
            title: 'Post Not Found',
        };
    }
    return {
        title: post.title,
        description: post.content.substring(0, 150),
    };
}

export default async function BlogPostPage({ params }: Props) {
    const post = await getBlogPostBySlug(params.slug);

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
