
import { Metadata } from 'next';
import BlogPageClient from './blog-page-client';

export const metadata: Metadata = {
    title: 'Nejat Blog',
    description: 'Read insightful articles about Islam, spirituality, and personal growth from the Nejat Pro team and community.',
}

export default function BlogPage() {
    return <BlogPageClient />;
}
