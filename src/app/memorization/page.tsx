
import { Metadata } from 'next';
import React, { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import MemorizationPageClient from './memorization-page-client';

export const metadata: Metadata = {
    title: 'Islamic Memorization Tool',
    description: 'Memorize Quran verses, duas, and other Islamic texts with audio playback and hide/show functionality. Save your texts to favorites for easy access.',
}

export default function MemorizationPage() {
    return (
        <Suspense fallback={<div className="flex-grow flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
            <MemorizationPageClient />
        </Suspense>
    );
}
