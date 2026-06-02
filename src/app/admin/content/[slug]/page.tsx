
import { redirect } from 'next/navigation';

/**
 * Wir verwenden hier denselben Parameternamen 'pageId', um den Next.js-Router zu befriedigen.
 * Auch wenn der Ordner anders heißt, muss der Name in der Signatur konsistent sein.
 */
export default function SlugRedirect({ params }: { params: { pageId: string } }) {
    redirect(`/admin/content-editor?pageId=${params.pageId}`);
}
