
import { Metadata } from 'next';
import ArkanAlImanClientPage from './arkan-al-iman-client';

export const metadata: Metadata = {
    title: 'The 6 Pillars of Iman (Faith) in Islam',
    description: 'Learn about the six fundamental articles of faith in Islam: belief in Allah, His Angels, His Books, His Messengers, the Last Day, and the Divine Decree.',
}

export default function ArkanAlImanPage() {
    return <ArkanAlImanClientPage />;
}
