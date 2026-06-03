
import { redirect } from 'next/navigation';

export default function AdminContentEditRedirect({ params }: { params: { slug: string } }) {
  redirect(`/admin/content-editor?pageId=${params.slug}`);
}
