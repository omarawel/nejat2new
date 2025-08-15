
import { Metadata } from 'next';
import { PrayerTimesComponent } from './prayer-times-component';

export const metadata: Metadata = {
    title: 'Islamic Prayer Times',
    description: 'Get accurate daily prayer times (Salat) for your location. Find out the times for Fajr, Dhuhr, Asr, Maghrib, and Isha based on your city.',
}

export default function PrayerTimesPage() {
    return <PrayerTimesComponent />;
}
