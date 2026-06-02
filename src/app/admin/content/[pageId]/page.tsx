
import { redirect } from 'next/navigation';

/**
 * Diese Seite wurde deaktiviert, um Routing-Konflikte zu lösen.
 * Die Inhaltsverwaltung erfolgt nun zentral über /admin/content-editor.
 */
export default function PageIdRedirect({ params }: { params: { pageId: string } }) {
    redirect(`/admin/content-editor?pageId=${params.pageId}`);
}
