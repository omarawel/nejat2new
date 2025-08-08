
'use client';

import { db } from './firebase';
import { doc, onSnapshot, setDoc, getDoc, Timestamp } from 'firebase/firestore';

export interface DonationLink {
    id: string;
    name: string;
    url: string;
    icon: string;
}

export interface DonationPageContent {
    de: {
        pageTitle: string;
        pageDescription: string;
        donationTitle: string;
        donationDescription: string;
    };
    en: {
        pageTitle: string;
        pageDescription: string;
        donationTitle: string;
        donationDescription: string;
    };
    links: DonationLink[];
    updatedAt?: Timestamp;
}

const DONATION_PAGE_DOC_PATH = 'siteContent/donationPage';

// Get real-time updates for donation page content
export const getDonationPageContent = (callback: (content: DonationPageContent | null) => void) => {
    const docRef = doc(db, DONATION_PAGE_DOC_PATH);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
            callback(docSnap.data() as DonationPageContent);
        } else {
            callback(null);
        }
    }, (error) => {
        console.error("Error fetching donation page content:", error);
        callback(null);
    });

    return unsubscribe;
};

// Update or create donation page content
export const updateDonationPageContent = (content: Partial<DonationPageContent>) => {
    const docRef = doc(db, DONATION_PAGE_DOC_PATH);
    return setDoc(docRef, {
        ...content,
        updatedAt: Timestamp.now()
    }, { merge: true });
};
