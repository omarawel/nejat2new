
import { Metadata } from 'next';
import AboutClientPage from './about-client';

export const metadata: Metadata = {
    title: 'About Us',
    description: 'Learn more about the mission and team behind Nejat Pro. Discover our vision for creating a digital companion for the global Muslim community.',
}

export default function AboutPage() {
    return <AboutClientPage />;
}
