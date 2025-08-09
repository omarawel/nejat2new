
import { Metadata } from 'next';
import { ArabicBasicsComponent } from './arabic-basics-component';

export const metadata: Metadata = {
    title: 'Learn Arabic Basics',
    description: 'Learn the Arabic alphabet, including all letters and their forms (isolated, initial, medial, final), as well as vowels and other important marks for reading.',
}

export default function ArabicBasicsPage() {
    return <ArabicBasicsComponent />;
}
