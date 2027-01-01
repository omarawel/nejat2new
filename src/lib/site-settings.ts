
import { db, isFirebaseConfigured } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { ContactAddressInfo, SocialLinksMap } from './contact-settings';

export interface SiteSettings {
    faviconUrl?: string;
    siteTitle?: string;
    adsEnabled?: boolean;
    adsenseClientId?: string;
    // Legacy aliases
    adsenseSlotId?: string;
    adsenseBlogSlotId?: string;
    // 12 Active Responsive Area Slots
    adsenseHomeSlotId?: string;
    adsenseBlogListSlotId?: string;
    adsenseBlogInArticleSlotId?: string;
    adsenseBlogEndSlotId?: string;
    adsenseContentSlotId?: string;
    adsensePrayerSlotId?: string;
    adsenseQiblaSlotId?: string;
    adsenseZakatSlotId?: string;
    adsenseKhutbahSlotId?: string;
    adsenseQuotesSlotId?: string;
    adsenseCommunitySlotId?: string;
    adsenseToolsSlotId?: string;
    // Prefix-matched ad-free route denylist
    adsNoAdRoutes?: string[];
    contactInfo?: Partial<ContactAddressInfo>;
    socialLinks?: SocialLinksMap;
}

const SETTINGS_DOC_PATH = 'config/siteSettings';

export const getSiteSettings = async (): Promise<SiteSettings | null> => {
    if (!isFirebaseConfigured) {
        return null;
    }
    try {
        const docRef = doc(db, SETTINGS_DOC_PATH);
        const docSnap = await Promise.race([
            getDoc(docRef).catch(() => null),
            new Promise<null>((resolve) => setTimeout(() => resolve(null), 2000)),
        ]);
        if (docSnap && docSnap.exists()) {
            return docSnap.data() as SiteSettings;
        }
    } catch {
        // Fall back to default site settings if Firestore is unreachable
    }
    return null;
};

export const updateSiteSettings = async (settings: Partial<SiteSettings>) => {
    const docRef = doc(db, SETTINGS_DOC_PATH);
    return setDoc(docRef, settings, { merge: true });
};
