
import { redirect } from 'next/navigation';

export default function ContentRedirectPage({ params }: { params: { pageId: string } }) {
    redirect(`/admin/content-editor?pageId=${params.pageId}`);
}
