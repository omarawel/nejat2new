
import { Metadata } from 'next';
import CompassPageClient from './compass-page-client';

export const metadata: Metadata = {
    title: 'Qibla Compass',
    description: 'Find the direction of the Qibla (Kaaba in Mecca) from your current location with our accurate online compass. Get the precise bearing and distance.',
}

export default function CompassPage() {
    return <CompassPageClient />;
}
