
import { redirect } from 'next/navigation';

/**
 * Diese Route ist deaktiviert, um Routing-Konflikte zu vermeiden.
 * Alle Anfragen werden zum zentralen Content-Editor umgeleitet.
 */
export default function InactivePage({ params }: { params: { pageId: string } }) {
    redirect(`/admin/content-editor?pageId=${params.pageId}`);
}
