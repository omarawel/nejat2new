
import { Metadata } from 'next';
import RevertsCornerClientPage from './reverts-corner-client';

export const metadata: Metadata = {
    title: "Revert's Corner: A Guide for New Muslims",
    description: "Welcome to Islam! Find essential resources and guidance on the Shahada, the pillars of faith and practice, how to pray, and finding a community.",
    openGraph: {
        title: "New to Islam? Start Your Journey Here | Nejat Pro",
        description: "A welcoming guide for new Muslims (reverts) covering the first steps, core beliefs, and how to find support.",
    }
};

export default function RevertsCornerPage() {
  return <RevertsCornerClientPage />;
}
