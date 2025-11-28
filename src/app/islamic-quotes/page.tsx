

import { Metadata } from 'next';
import IslamicQuotesClientPage from './islamic-quotes-client';

export const metadata: Metadata = {
    title: 'Inspirational Islamic Quotes',
    description: 'A daily dose of wisdom from great scholars and thinkers of Islam to nourish the soul and inspire the mind.',
    openGraph: {
        title: "Daily Islamic Quotes for Inspiration | Nejat Pro",
        description: "Find wisdom and motivation from the sayings of Islamic scholars and thinkers."
    }
};

export default function IslamicQuotesPage() {
    return <IslamicQuotesClientPage />;
}
