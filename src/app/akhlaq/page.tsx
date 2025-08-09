
import { Metadata } from 'next';
import AkhlaqClientPage from './akhlaq-client';

export const metadata: Metadata = {
    title: 'Good Manners in Islam (Akhlaq)',
    description: 'Learn about the key virtues and exemplary character traits in Islam, including sincerity (Ikhlas), patience (Sabr), kindness, and truthfulness.',
}

export default function AkhlaqPage() {
    return <AkhlaqClientPage />;
}
