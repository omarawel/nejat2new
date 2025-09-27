
import { Metadata } from 'next';
import AboutClientPage from './about-client';

export const metadata: Metadata = {
    title: 'About Us',
    description: 'Learn more about the mission, vision, and team behind Nejat Pro. Discover our goal to create a comprehensive digital companion for the global Muslim community.',
    openGraph: {
        title: 'About Nejat Pro',
        description: 'Discover the mission and vision behind Nejat Pro.',
        url: 'https://nejatpro.com/about',
        type: 'website',
    },
     twitter: {
        card: 'summary',
        title: 'About Nejat Pro',
        description: 'Learn about the team and vision behind the all-in-one Islamic app.',
    },
}

export default function AboutPage() {
    return <AboutClientPage />;
}
