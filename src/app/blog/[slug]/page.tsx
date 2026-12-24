import { getBlogPostBySlug } from '@/lib/blog';
import { getCuratedPostBySlug } from '@/lib/default-blog-posts';
import type { Metadata } from 'next';
import BlogPostClientPage, { type ServerRenderedPostDTO } from './blog-post-client';
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  buildBreadcrumbSchema,
} from '@/lib/seo';
import { getAdminFirestore } from '@/lib/firebase-admin';
import {
  EDITORIAL_COLLECTION,
  mapFirestoreDocToContentDTO,
} from '@/lib/content-api-store';
import { renderContentToSafeHtml } from '@/lib/content-api-types';

async function loadServerPostBySlug(slug: string): Promise<ServerRenderedPostDTO | null> {
  try {
    const db = getAdminFirestore();
    const snap = await db
      .collection(EDITORIAL_COLLECTION)
      .where('slug', '==', slug)
      .limit(1)
      .get();

    if (snap.empty) return null;
    const dto = mapFirestoreDocToContentDTO(snap.docs[0]);
    if (dto.status !== 'published') return null;

    let translationLink: ServerRenderedPostDTO['translationLink'] = null;
    if (dto.translation_group_id) {
      const siblingSnap = await db
        .collection(EDITORIAL_COLLECTION)
        .where('translationGroupId', '==', dto.translation_group_id)
        .limit(5)
        .get();
      const sibling = siblingSnap.docs
        .map((d) => mapFirestoreDocToContentDTO(d))
        .find((s) => s.id !== dto.id && s.status === 'published' && s.language !== dto.language);
      if (sibling) {
        translationLink = {
          slug: sibling.slug,
          language: sibling.language,
          title: sibling.title,
        };
      }
    }

    return {
      id: dto.id,
      type: dto.type,
      slug: dto.slug,
      title: dto.title,
      excerpt: dto.excerpt,
      safeHtml: renderContentToSafeHtml(dto.body, dto.body_format),
      author: dto.author,
      speaker: dto.speaker,
      coverImageUrl: dto.cover_image_url,
      category: dto.category,
      tags: dto.tags,
      language: dto.language,
      sources: dto.sources,
      seoTitle: dto.seo_title || null,
      metaDescription: dto.meta_description || null,
      publishedAt: dto.published_at || dto.created_at,
      translationLink,
    };
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const serverPost = await loadServerPostBySlug(params.slug);
  if (serverPost) {
    const canonicalUrl = `${SITE_URL}/blog/${serverPost.slug}`;
    const metaTitle = serverPost.seoTitle || serverPost.title;
    const description = serverPost.metaDescription || serverPost.excerpt || serverPost.title;
    const ogImage = serverPost.coverImageUrl || DEFAULT_OG_IMAGE;

    return {
      title: metaTitle,
      description,
      keywords: [
        ...serverPost.tags,
        ...(serverPost.category ? [serverPost.category] : []),
        serverPost.type,
        'Nejat Pro',
      ],
      alternates: {
        canonical: canonicalUrl,
        languages: {
          [serverPost.language === 'de' ? 'de-DE' : 'en-US']: canonicalUrl,
          ...(serverPost.translationLink
            ? {
                [serverPost.translationLink.language === 'de' ? 'de-DE' : 'en-US']:
                  `${SITE_URL}/blog/${serverPost.translationLink.slug}`,
              }
            : {}),
          'x-default': canonicalUrl,
        },
      },
      openGraph: {
        title: `${metaTitle} | ${SITE_NAME}`,
        description,
        url: canonicalUrl,
        siteName: SITE_NAME,
        type: 'article',
        publishedTime: serverPost.publishedAt,
        authors: [serverPost.author],
        section: serverPost.category || serverPost.type,
        images: [{ url: ogImage }],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${metaTitle} | ${SITE_NAME}`,
        description,
        images: [ogImage],
      },
    };
  }

  const curated = getCuratedPostBySlug(params.slug);
  const firestorePost = curated ? null : await getBlogPostBySlug(params.slug);

  if (curated) {
    const title = curated.title.de;
    const description = curated.excerpt.de;
    const canonicalUrl = `${SITE_URL}/blog/${curated.slug}`;
    return {
      title,
      description,
      keywords: [
        curated.category.de,
        curated.category.en,
        curated.title.de,
        curated.title.en,
        'Nejat Pro Blog',
        'Islamisches Wissen',
        'Islamic Knowledge',
      ],
      alternates: {
        canonical: canonicalUrl,
        languages: {
          'de-DE': canonicalUrl,
          'en-US': `${canonicalUrl}?lang=en`,
          'x-default': canonicalUrl,
        },
      },
      robots: {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          'max-snippet': -1,
          'max-image-preview': 'large',
        },
      },
      openGraph: {
        title: `${title} | ${SITE_NAME}`,
        description,
        url: canonicalUrl,
        siteName: SITE_NAME,
        type: 'article',
        publishedTime: curated.publishedAt,
        authors: [curated.author],
        section: curated.category.de,
        images: [
          {
            url: DEFAULT_OG_IMAGE,
            width: 512,
            height: 512,
            alt: title,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${title} | ${SITE_NAME}`,
        description,
        images: [DEFAULT_OG_IMAGE],
      },
    };
  }

  if (!firestorePost) {
    return {
      title: 'Artikel nicht gefunden | Post Not Found',
      description: 'Der gesuchte Blog-Artikel konnte nicht gefunden werden.',
      robots: { index: false, follow: true },
    };
  }

  const description =
    firestorePost.excerpt ||
    (firestorePost.content.length > 155
      ? firestorePost.content.substring(0, 152) + '...'
      : firestorePost.content);
  const title = firestorePost.seoTitle || firestorePost.title;
  const canonicalUrl = `${SITE_URL}/blog/${firestorePost.slug}`;
  const ogImage = firestorePost.coverImageUrl || firestorePost.imageUrl || DEFAULT_OG_IMAGE;

  return {
    title,
    description: firestorePost.metaDescription || description,
    keywords: [
      ...(firestorePost.tags || []),
      firestorePost.title,
      'Nejat Pro Blog',
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description: firestorePost.metaDescription || description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      type: 'article',
      publishedTime: firestorePost.createdAt.toDate().toISOString(),
      authors: [firestorePost.author],
      images: [{ url: ogImage }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_NAME}`,
      description: firestorePost.metaDescription || description,
      images: [ogImage],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const serverPost = await loadServerPostBySlug(params.slug);
  const curated = serverPost ? null : getCuratedPostBySlug(params.slug);
  const canonicalUrl = `${SITE_URL}/blog/${params.slug}`;

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Startseite', path: '/' },
    { name: 'Blog & Wissensjournal', path: '/blog' },
    {
      name: serverPost ? serverPost.title : curated ? curated.title.de : params.slug,
      path: `/blog/${params.slug}`,
    },
  ]);

  const articleJsonLd = serverPost
    ? {
        '@context': 'https://schema.org',
        '@type': serverPost.type === 'news' ? 'NewsArticle' : 'Article',
        headline: serverPost.title,
        description: serverPost.metaDescription || serverPost.excerpt,
        inLanguage: serverPost.language,
        articleSection: serverPost.category || serverPost.type,
        keywords: serverPost.tags,
        image: serverPost.coverImageUrl || DEFAULT_OG_IMAGE,
        datePublished: serverPost.publishedAt,
        dateModified: serverPost.publishedAt,
        citation: serverPost.sources.length > 0 ? serverPost.sources : undefined,
        author: {
          '@type': 'Organization',
          name: serverPost.author,
          url: SITE_URL,
        },
        publisher: {
          '@type': 'Organization',
          '@id': `${SITE_URL}/#organization`,
          name: SITE_NAME,
          url: SITE_URL,
          logo: {
            '@type': 'ImageObject',
            url: DEFAULT_OG_IMAGE,
            width: 512,
            height: 512,
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
      }
    : curated
      ? {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: curated.title.de,
          alternativeHeadline: curated.title.en,
          description: curated.excerpt.de,
          inLanguage: ['de', 'en'],
          articleSection: curated.category.de,
          keywords: [curated.category.de, curated.category.en, 'Nejat Pro', 'Islam'],
          image: DEFAULT_OG_IMAGE,
          datePublished: curated.publishedAt,
          dateModified: curated.publishedAt,
          author: {
            '@type': 'Organization',
            name: curated.author,
            url: SITE_URL,
          },
          publisher: {
            '@type': 'Organization',
            '@id': `${SITE_URL}/#organization`,
            name: SITE_NAME,
            url: SITE_URL,
            logo: {
              '@type': 'ImageObject',
              url: DEFAULT_OG_IMAGE,
              width: 512,
              height: 512,
            },
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': canonicalUrl,
          },
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {articleJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />
      )}
      <BlogPostClientPage
        slug={params.slug}
        curatedPost={curated}
        serverPost={serverPost}
      />
    </>
  );
}
