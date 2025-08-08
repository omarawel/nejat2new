import { Metadata } from 'next';
import QuranPageClient from './actions';

export const metadata: Metadata = {
    title: 'Holy Quran',
    description: 'Browse, read, and listen to the Holy Quran. Search for verses, view translations in different languages, and use offline access.',
}

export default function QuranPage() {
    return <QuranPageClient />;
}
