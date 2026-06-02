
import { redirect } from 'next/navigation';

export default function PageRedirect({ params }: { params: { slug: string } }) {
    redirect(`/admin/content-editor?pageId=${params.slug}`);
}
