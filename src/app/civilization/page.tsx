
import { Metadata } from 'next';
import CivilizationClientPage from './civilization-client';

export const metadata: Metadata = {
    title: "Islamic Civilization: The Golden Age",
    description: "Explore the vast contributions of the Islamic Golden Age to science, medicine, architecture, mathematics, and philosophy. Discover the innovations that shaped history.",
    openGraph: {
        title: "The Golden Age of Islamic Civilization | Nejat Pro",
        description: "A deep dive into the scientific, artistic, and cultural achievements of the Islamic world.",
    }
};

export default function CivilizationPage() {
    return <CivilizationClientPage />;
}
