
import { Metadata } from 'next';
import AmbassadorClientPage from './ambassador-client';

export const metadata: Metadata = {
    title: "Become a Nejat Ambassador",
    description: "Join the Nejat Ambassador program, share valuable Islamic knowledge with your community, and earn a 15% commission on all sales generated through your link. Apply now!",
    openGraph: {
        title: "Nejat Pro Ambassador Program",
        description: "Get paid to share the blessing of knowledge. Join our mission and earn rewards.",
        url: "https://nejatpro.com/ambassador",
    },
     twitter: {
        card: 'summary',
        title: "Become a Nejat Ambassador and Earn Rewards",
        description: "Join our mission to spread beneficial Islamic knowledge and get paid for it.",
    },
};


export default function AmbassadorPage() {
    return <AmbassadorClientPage />;
}
