
"use client"

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

/**
 * Redirecting dynamic routes to the static editor path to avoid slug conflicts.
 */
export default function AdminContentRedirect() {
    const router = useRouter();
    const params = useParams();
    const pageId = params.pageId;

    useEffect(() => {
        if (pageId) {
            router.replace(`/admin/content-editor?pageId=${pageId}`);
        } else {
            router.replace('/admin/content');
        }
    }, [router, pageId]);
    
    return null;
}
