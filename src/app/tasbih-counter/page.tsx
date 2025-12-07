
import { Metadata } from 'next';
import TasbihCounterClientPage from './tasbih-counter-client';


export const metadata: Metadata = {
    title: "Digital Tasbih Counter",
    description: "Use our free online Tasbih counter to easily keep track of your Dhikr, praises, and supplications. Set targets for 33, 99, or 100 counts.",
    openGraph: {
        title: "Online Tasbih Counter | Nejat Pro",
        description: "A simple and beautiful digital counter for your daily Dhikr.",
    }
};

export default function TasbihCounterPage() {
    return <TasbihCounterClientPage />;
}
