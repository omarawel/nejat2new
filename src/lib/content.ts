
'use client';

import { db } from './firebase';
import { doc, getDoc, setDoc, onSnapshot, collection, getDocs, Timestamp } from 'firebase/firestore';

export interface Section {
    key: string;
    title: string;
    content: string;
    image?: string;
    hint?: string;
}

export interface LanguageContent {
    title: string;
    description: string;
    sections: Section[];
    faqs?: { q: string, a: string }[];
}

export interface PageContent {
    de: LanguageContent;
    en: LanguageContent;
    updatedAt?: Timestamp;
    heroMediaUrl?: string;
    heroMediaType?: 'image' | 'video';
}

const COLLECTION_NAME = 'siteContent';

export const getPageContent = async (pageKey: string, language: 'de' | 'en'): Promise<LanguageContent | null> => {
    try {
        const docRef = doc(db, COLLECTION_NAME, pageKey);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
            return docSnap.data()[language] || null;
        }
    } catch (error) {
        console.error(`Error fetching page content for ${pageKey}:`, error);
    }
    return null;
}

export const getAllPages = async (): Promise<{ id: string, data: PageContent }[]> => {
    const colRef = collection(db, COLLECTION_NAME);
    const snap = await getDocs(colRef);
    return snap.docs.map(d => ({ id: d.id, data: d.data() as PageContent }));
}

export const updatePageContent = async (pageKey: string, content: Partial<PageContent>) => {
    const docRef = doc(db, COLLECTION_NAME, pageKey);
    return setDoc(docRef, {
        ...content,
        updatedAt: Timestamp.now()
    }, { merge: true });
}

export const subscribeToPageContent = (pageKey: string, callback: (content: PageContent | null) => void) => {
    const docRef = doc(db, COLLECTION_NAME, pageKey);
    return onSnapshot(docRef, (snap) => {
        if (snap.exists()) {
            callback(snap.data() as PageContent);
        } else {
            callback(null);
        }
    }, (error) => {
        console.error(`Error subscribing to page content for ${pageKey}:`, error);
        callback(null);
    });
}
