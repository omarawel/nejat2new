
import { Metadata } from 'next';
import QuranicEmotionClientPage from './quranic-emotion-client';

export const metadata: Metadata = {
    title: 'Quranic Emotion: Find a Verse for Your Feeling',
    description: 'Feeling happy, sad, or anxious? Enter your emotion and get a relevant and comforting verse from the Holy Quran.',
}

export default function QuranicEmotionPage() {
    return <QuranicEmotionClientPage />;
}
