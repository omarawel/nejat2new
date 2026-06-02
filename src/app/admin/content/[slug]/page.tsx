
"use client"

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

/**
 * Redirecting dynamic routes to the static editor path to avoid slug conflicts.
 */
export default function LegacySlugRedirect() {
    const router = useRouter();
    const params = useParams();
    const slug = params.slug;

    useEffect(() => {
        if (slug) {
            router.replace(`/admin/content-editor?pageId=${slug}`);
        } else {
            router.replace('/admin/content');
        }
    }, [router, slug]);
    
    return null;
}
