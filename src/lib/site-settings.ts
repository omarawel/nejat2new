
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
    // All 25 Active Responsive Area Slots + 7 Multi-Placement / Optional Slots (Stand: 02.01.2027)
    adsenseHomeSlotId?: string;
    adsenseHomeMidSlotId?: string;
    adsenseHomeBottomSlotId?: string;
    adsenseHomeInFeedSlotId?: string;
    adsenseMultiplexSlotId?: string;
    adsenseBlogListSlotId?: string;
    adsenseBlogListInFeed2SlotId?: string;
    adsenseBlogListInFeed3SlotId?: string;
    adsenseBlogInArticleSlotId?: string;
    adsenseArticleMidSlotId?: string;
    adsenseBlogEndSlotId?: string;
    adsenseContentSlotId?: string;
    adsensePrayerSlotId?: string;
    adsenseQiblaSlotId?: string;
    adsenseZakatSlotId?: string;
    adsenseKhutbahSlotId?: string;
    adsenseQuotesSlotId?: string;
    adsenseCommunitySlotId?: string;
    adsenseToolsSlotId?: string;
    adsenseAiToolsSlotId?: string;
    adsenseDhikrDuaSlotId?: string;
    adsenseCalendarRamadanSlotId?: string;
    adsenseHistoryProphetsSlotId?: string;
    adsenseFaithBasicsSlotId?: string;
    adsenseWorshipGuideSlotId?: string;
    adsenseLifeFamilySlotId?: string;
    adsenseArabicNamesSlotId?: string;
    adsenseMagazineSlotId?: string;
    adsenseNewsSlotId?: string;
    adsenseAuthAccountSlotId?: string;
    adsenseAboutSupportSlotId?: string;
    adsenseProPremiumSlotId?: string;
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
