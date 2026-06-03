
import { fetchPageContent } from "@/lib/content";

export default async function Page({ params }: { params: { slug: string } }) {
  const content = await fetchPageContent(params.slug);

  return (
    <div>
      <h1>{content.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: content.html }} />
    </div>
  );
}
