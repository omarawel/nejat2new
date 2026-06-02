
import { redirect } from 'next/navigation';

/**
 * Zentrale Umleitung für Inhaltsseiten im Admin-Bereich.
 * Diese Route verwendet 'pageId' als Parameter, um Konflikte mit anderen
 * dynamischen Routen auf derselben Ebene zu vermeiden.
 */
export default function PageRedirect({ params }: { params: { pageId: string } }) {
    redirect(`/admin/content-editor?pageId=${params.pageId}`);
}
