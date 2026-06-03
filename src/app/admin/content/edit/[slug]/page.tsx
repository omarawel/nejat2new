
import { fetchPageContent } from "@/lib/content";
import { PageContent } from "@/lib/types";

export default async function Page({ params }: { params: { slug: string } }) {
  const content: PageContent = await fetchPageContent(params.slug);

  return (
    <div>
      <h1>Edit {content.title}</h1>
      {/* Add your edit form here */}
    </div>
  );
}
