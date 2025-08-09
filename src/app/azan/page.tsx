
import { Metadata } from 'next';
import AzanPageClient from './azan-page-client';

export const metadata: Metadata = {
    title: 'Adhan & Iqamah: The Call to Prayer',
    description: 'Learn the words, meaning, and etiquette of the Islamic call to prayer (Adhan) and the call to commence prayer (Iqamah).',
}

export default function AzanPage() {
    return <AzanPageClient />;
}
