
import { redirect } from 'next/navigation';

/**
 * Diese Seite wurde deaktiviert, um Routing-Konflikte zu lösen.
 * Die Inhaltsverwaltung erfolgt nun zentral über /admin/content-editor.
 * Wir verwenden hier denselben Parameternamen 'pageId', um den Next.js-Router zu befriedigen.
 */
export default function SlugRedirect({ params }: { params: { pageId: string } }) {
    redirect(`/admin/content-editor?pageId=${params.pageId}`);
}
