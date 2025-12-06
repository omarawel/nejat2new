
import { getBlogPostBySlug } from '@/lib/blog';
import type { Metadata } from 'next';
import BlogPostClientPage from './blog-post-client';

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


export default function BlogPostPage({ params }: { params: { slug: string } }) {
    return <BlogPostClientPage slug={params.slug} />;
}
