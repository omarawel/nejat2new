
import { redirect } from 'next/navigation';

export default function AdminContentEditSlugRedirect({ params }: { params: { slug: string } }) {
    redirect(`/admin/content-editor?pageId=${params.slug}`);
}
