import { Metadata } from 'next';
import HadithPageClient from './actions';

export const metadata: Metadata = {
    title: 'Hadith Collection',
    description: 'Search and read from authentic Hadith collections like Sahih al-Bukhari. Find guidance from the life and sayings of the Prophet Muhammad (ﷺ).',
}

export default function HadithPage() {
    return <HadithPageClient />;
}
