
import { Metadata } from 'next';
import IslamicStoriesClientPage from './islamic-stories-client';

export const metadata: Metadata = {
    title: "Inspiring Islamic Stories",
    description: "Read inspiring stories from the Quran and Sunnah, including tales of the prophets, the companions, and valuable moral lessons for everyday life.",
    openGraph: {
        title: "A Collection of Islamic Stories | Nejat Pro",
        description: "Discover timeless wisdom and moral guidance from the rich narrative tradition of Islam.",
    }
};

export default function IslamicStoriesPage() {
  return <IslamicStoriesClientPage />;
}
