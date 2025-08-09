
import { Metadata } from 'next';
import { ArabicNumbersComponent } from './arabic-numbers-component';

export const metadata: Metadata = {
    title: 'Learn Arabic Numbers',
    description: 'Learn to read, write, and pronounce Arabic numbers. Use our interactive tool to convert any number into Eastern Arabic numerals and listen to the pronunciation.',
};

export default function ArabicNumbersPage() {
    return <ArabicNumbersComponent />;
}
