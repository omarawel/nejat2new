
import { redirect } from 'next/navigation';

/**
 * Zentraler Redirect-Handler für Inhaltsseiten.
 * Verhindert Routing-Konflikte durch Verweis auf den dedizierten Editor.
 */
export default function PageIdRedirect({ params }: { params: { pageId: string } }) {
    redirect(`/admin/content-editor?pageId=${params.pageId}`);
}
