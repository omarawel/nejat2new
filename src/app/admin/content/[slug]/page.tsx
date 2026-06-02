
import { redirect } from 'next/navigation';

/**
 * Diese Seite wurde vereinheitlicht, um Routing-Konflikte zu vermeiden.
 * Wir nutzen jetzt 'pageId' als Standard-Parameter.
 */
export default function SlugRedirectPage({ params }: { params: { pageId: string } }) {
    redirect(`/admin/content-editor?pageId=${params.pageId}`);
}
