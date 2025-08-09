
import { Metadata } from 'next';
import { AsmaUlHusnaComponent } from './asma-ul-husna-component';

export const metadata: Metadata = {
    title: 'Asma-ul-Husna: The 99 Names of Allah',
    description: 'Learn and listen to the 99 most beautiful names of Allah, with their meanings in English and German. An interactive tool to help with memorization and understanding.',
}

export default function AsmaUlHusnaPage() {
    return <AsmaUlHusnaComponent />;
}
