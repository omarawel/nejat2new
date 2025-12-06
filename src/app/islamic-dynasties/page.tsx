
import { Metadata } from 'next';
import IslamicDynastiesClientPage from './islamic-dynasties-client';

export const metadata: Metadata = {
    title: "Islamic Dynasties & The Ummah",
    description: "Learn about the concept of the Ummah and the history of major Islamic dynasties like the Umayyads, Abbasids, Ayyubids, and Ottomans.",
    openGraph: {
        title: "History of Islamic Dynasties | Nejat Pro",
        description: "A journey through the great empires of Islamic history and the global Muslim community (Ummah).",
    }
};

export default function IslamicDynastiesPage() {
  return <IslamicDynastiesClientPage />;
}
