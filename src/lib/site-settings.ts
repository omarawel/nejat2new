
import { db } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export interface SiteSettings {
    faviconUrl?: string;
    siteTitle?: string;
    adsEnabled?: boolean;
}

const SETTINGS_DOC_PATH = 'config/siteSettings';

export const getSiteSettings = async (): Promise<SiteSettings | null> => {
    try {
        const docRef = doc(db, SETTINGS_DOC_PATH);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return docSnap.data() as SiteSettings;
        }
    } catch (error) {
        console.error("Error fetching site settings:", error);
    }
    return null;
};

export const updateSiteSettings = async (settings: Partial<SiteSettings>) => {
    const docRef = doc(db, SETTINGS_DOC_PATH);
    return setDoc(docRef, settings, { merge: true });
};
