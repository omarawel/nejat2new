
import { redirect } from 'next/navigation';

/**
 * Zentrale Umleitung für Inhaltsseiten im Admin-Bereich.
 */
export default function AdminContentRedirect({ params }: { params: { pageId: string } }) {
    redirect(`/admin/content-editor?pageId=${params.pageId}`);
}
