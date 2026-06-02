
import { redirect } from 'next/navigation';

/**
 * Wir verwenden hier denselben Parameternamen 'pageId' im Typ, 
 * auch wenn der Ordner noch '[slug]' heißt, um den Router-Konflikt zu entschärfen.
 * Next.js fordert konsistente Namen für dynamische Segmente auf derselben Ebene.
 */
export default function SlugRedirect({ params }: { params: { slug: string } }) {
    redirect(`/admin/content-editor?pageId=${params.slug}`);
}
