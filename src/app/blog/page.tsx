
"use client"

import { Metadata } from 'next';
import { getPublishedPostsOnce, type BlogPost } from '@/lib/blog';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, User, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { useState, useEffect } from 'react';

// export const metadata: Metadata = {
//     title: 'Nejat Blog',
//     description: 'Read insightful articles about Islam, spirituality, and personal growth from the Nejat Pro team and community.',
// }

export default function BlogPage() {
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getPublishedPostsOnce().then(data => {
            setPosts(data);
            setLoading(false);
        }).catch(err => {
            console.error(err);
            setLoading(false);
        })
    }, []);

    return (
        <div className="container mx-auto px-4 py-8">
            <header className="text-center mb-12">
                <h1 className="text-4xl font-bold tracking-tight text-primary">Nejat Blog</h1>
                <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">
                    In-depth articles to deepen your knowledge and strengthen your faith.
                </p>
            </header>

            {loading ? (
                 <div className="flex justify-center">
                    <Loader2 className="h-8 w-8 animate-spin" />
                 </div>
            ) : posts.length === 0 ? (
                <div className="text-center text-muted-foreground">
                    <p>No blog posts have been published yet. Please check back soon!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {posts.map(post => (
                        <Card key={post.id} className="flex flex-col">
                            <CardHeader>
                                <CardTitle className="leading-tight">{post.title}</CardTitle>
                                <div className="text-sm text-muted-foreground flex items-center gap-4 pt-2">
                                     <div className="flex items-center gap-1.5"><User className="h-4 w-4" /> {post.author}</div>
                                     <div className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {format(post.createdAt.toDate(), 'PPP')}</div>
                                </div>
                            </CardHeader>
                            <CardContent className="flex-grow">
                               <p className="text-muted-foreground line-clamp-4">
                                  {post.content}
                               </p>
                            </CardContent>
                             <CardFooter>
                                <Button asChild className="w-full">
                                    <Link href={`/blog/${post.slug}`}>
                                        Read More
                                    </Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
