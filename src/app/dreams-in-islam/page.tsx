
import { Metadata } from 'next';
import DreamsInIslamClientPage from './dreams-in-islam-client';

export const metadata: Metadata = {
    title: "Understanding Dreams in Islam",
    description: "Learn about the three types of dreams in Islam (Ru'ya, Hulum, Nafs) and the proper etiquette for responding to good and bad dreams according to the Sunnah.",
    openGraph: {
        title: "The Islamic Perspective on Dreams | Nejat Pro",
        description: "A guide to the types of dreams and their meanings in Islam.",
    }
};

export default function DreamsInIslamPage() {
    return <DreamsInIslamClientPage />;
}
