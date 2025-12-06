
import { Metadata } from 'next';
import IslamicArtClientPage from './islamic-art-client';

export const metadata: Metadata = {
    title: "Islamic Art & Culture",
    description: "Explore the rich history and diverse forms of Islamic art, from intricate calligraphy and geometric patterns to majestic architecture. Understand the spiritual significance and beauty behind these timeless traditions.",
    openGraph: {
        title: "Discover the World of Islamic Art | Nejat Pro",
        description: "A visual and educational journey into the calligraphy, geometry, and architecture that define Islamic artistic expression.",
    },
};

export default function IslamicArtPage() {
    return <IslamicArtClientPage />;
}
