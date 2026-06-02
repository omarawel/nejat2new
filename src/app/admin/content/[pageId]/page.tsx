
import { redirect } from 'next/navigation';

export default function PageIdRedirect({ params }: { params: { pageId: string } }) {
    redirect(`/admin/content-editor?pageId=${params.pageId}`);
}
