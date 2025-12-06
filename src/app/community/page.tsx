import { Metadata } from 'next';
import CommunityClientPage from './community-client';

export const metadata: Metadata = {
    title: "Nejat Pro Community",
    description: "Join the Nejat Pro community. Connect with other Muslims, participate in online events and study groups, and grow in your faith together.",
    openGraph: {
        title: "Connect with the Nejat Pro Community",
        description: "Find study groups, join events, and discuss Islamic topics with like-minded individuals.",
    }
};

export default function CommunityPage() {
    return <CommunityClientPage />;
}
