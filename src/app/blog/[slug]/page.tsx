import { getBlogPostBySlug } from '@/lib/blog';
import { getCuratedPostBySlug } from '@/lib/default-blog-posts';
import type { Metadata } from 'next';
import BlogPostClientPage from './blog-post-client';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const curated = getCuratedPostBySlug(params.slug);
  const firestorePost = curated ? null : await getBlogPostBySlug(params.slug);

  if (curated) {
    const title = curated.title.de;
    const description = curated.excerpt.de;
    return {
      title,
      description,
      alternates: {
        canonical: `https://nejatpro.com/blog/${curated.slug}`,
      },
      openGraph: {
        title,
        description,
        url: `https://nejatpro.com/blog/${curated.slug}`,
        type: 'article',
        publishedTime: curated.publishedAt,
        authors: [curated.author],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
      },
    };
  }

  if (!firestorePost) {
    return {
      title: 'Artikel nicht gefunden | Post Not Found',
      description: 'Der gesuchte Blog-Artikel konnte nicht gefunden werden.',
    };
  }

  const description = firestorePost.content.length > 155
    ? firestorePost.content.substring(0, 152) + '...'
    : firestorePost.content;

  return {
    title: firestorePost.title,
    description,
    alternates: {
      canonical: `https://nejatpro.com/blog/${firestorePost.slug}`,
    },
    openGraph: {
      title: firestorePost.title,
      description,
      url: `https://nejatpro.com/blog/${firestorePost.slug}`,
      type: 'article',
      publishedTime: firestorePost.createdAt.toDate().toISOString(),
      authors: [firestorePost.author],
      images: firestorePost.imageUrl ? [{ url: firestorePost.imageUrl }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: firestorePost.title,
      description,
      images: firestorePost.imageUrl ? [firestorePost.imageUrl] : [],
    },
  };
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const curated = getCuratedPostBySlug(params.slug);

  const jsonLd = curated
    ? {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: curated.title.de,
        description: curated.excerpt.de,
        datePublished: curated.publishedAt,
        author: {
          '@type': 'Organization',
          name: curated.author,
        },
        publisher: {
          '@type': 'Organization',
          name: 'Nejat Pro',
          url: 'https://nejatpro.com',
        },
        mainEntityOfPage: `https://nejatpro.com/blog/${curated.slug}`,
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <BlogPostClientPage slug={params.slug} curatedPost={curated} />
    </>
  );
}
