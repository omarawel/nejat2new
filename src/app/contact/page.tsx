
import { Metadata } from 'next';
import ContactPageClient from './contact-page-client';

export const metadata: Metadata = {
    title: 'Contact Us',
    description: 'Get in touch with the Nejat Pro team. Send us your questions, suggestions, or support requests through our contact form.',
}

export default function ContactPage() {
    return <ContactPageClient />;
}
