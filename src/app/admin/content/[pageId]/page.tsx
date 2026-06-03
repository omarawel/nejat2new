
import { redirect } from 'next/navigation';

export default function AdminContentRedirect({ params }: { params: { pageId: string } }) {
  redirect(`/admin/content-editor?pageId=${params.pageId}`);
}
