
import { redirect } from 'next/navigation';

/**
 * Diese Route wurde vereinheitlicht. 
 * Wir nutzen jetzt 'pageId' als Standard-Parameter im CMS-Kontext.
 */
export default function InactivePage({ params }: { params: { slug: string } }) {
    redirect(`/admin/content-editor?pageId=${params.slug}`);
}
