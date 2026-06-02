
import { redirect } from 'next/navigation';

export default function EditRedirect({ params }: { params: { slug: string } }) {
    redirect(`/admin/content-editor?pageId=${params.slug}`);
}
