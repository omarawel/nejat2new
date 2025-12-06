
import { Metadata } from 'next';
import ArkanAlIslamClientPage from './arkan-al-islam-client';

export const metadata: Metadata = {
    title: "The 5 Pillars of Islam",
    description: "Learn about the five fundamental pillars of Islam: Shahada (Faith), Salah (Prayer), Zakat (Charity), Sawm (Fasting), and Hajj (Pilgrimage).",
    openGraph: {
        title: "Discover the 5 Pillars of Islam | Nejat Pro",
        description: "An easy-to-understand guide to the core practices that define a Muslim's life.",
    }
};

export default function ArkanAlIslamPage() {
    return <ArkanAlIslamClientPage />;
}
