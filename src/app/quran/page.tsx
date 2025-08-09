
import { Metadata } from 'next';
import QuranPageClient from './quran-page-client';
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';

export const metadata: Metadata = {
    title: 'The Holy Quran',
    description: 'Browse, read, and reflect upon the words of Allah with translations in multiple languages. Use search to find verses and download the Quran for offline access.',
};

export default function QuranPage() {
    return (
        <Suspense fallback={<div className="flex-grow flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
            <QuranPageClient />
        </Suspense>
    );
}
