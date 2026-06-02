
import { redirect } from 'next/navigation';

/**
 * Um den Routing-Konflikt 'pageId' !== 'slug' zu lösen, 
 * leiten wir auch hier konsistent auf den Content-Editor weiter.
 */
export default function SlugRedirect({ params }: { params: { slug: string } }) {
    redirect(`/admin/content-editor?pageId=${params.slug}`);
}
