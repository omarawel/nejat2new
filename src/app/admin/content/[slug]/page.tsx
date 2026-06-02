
"use client"

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

/**
 * Diese Route wird deaktiviert, um Konflikte mit der CMS-Struktur zu vermeiden.
 * Alle Bearbeitungen erfolgen nun über /admin/content/edit/[pageId]
 */
export default function ConflictResolutionPage() {
    const router = useRouter();
    const params = useParams();
    const slug = params.slug;

    useEffect(() => {
        if (slug) {
            router.replace(`/admin/content/edit/${slug}`);
        } else {
            router.replace('/admin/content');
        }
    }, [router, slug]);
    
    return null;
}
