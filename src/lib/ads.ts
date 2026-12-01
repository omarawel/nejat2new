
"use client"

import { db } from './firebase';
import { collection, addDoc, onSnapshot, query, doc, deleteDoc, updateDoc, Timestamp, orderBy, where, getDocs } from 'firebase/firestore';
import { shuffleArray } from './utils';

export interface Ad {
  id: string;
  slotIds: string[];
  title: string;
  description: string;
  type: 'image' | 'video';
  imageUrl: string | null;
  videoUrl: string | null;
  linkUrl: string;
  actionButtonText: string;
  active: boolean;
  createdAt: Timestamp;
}

// Get real-time updates for all ads (for admin panel)
export const getAds = (callback: (ads: Ad[]) => void) => {
  const adsCol = collection(db, 'ads');
  const q = query(adsCol, orderBy('createdAt', 'desc'));

  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const ads: Ad[] = [];
    querySnapshot.forEach((doc) => {
      ads.push({ id: doc.id, ...doc.data() } as Ad);
    });
    callback(ads);
  }, (error) => {
      console.error("Error fetching ads:", error)
      callback([])
  });

  return unsubscribe;
};

// Add a new ad
export const addAd = (ad: Omit<Ad, 'id' | 'createdAt'>) => {
  const dataToSave = {
    ...ad,
    active: ad.active ?? true, // Default to active
    createdAt: Timestamp.now(),
  };
  const adsCol = collection(db, 'ads');
  return addDoc(adsCol, dataToSave);
};


// Update an existing ad
export const updateAd = (adId: string, data: Partial<Omit<Ad, 'id' | 'createdAt'>>) => {
    if (!adId) {
        throw new Error("Ad ID is required for update.");
    }
    const adDoc = doc(db, 'ads', adId);
    
    const updateData = {
        ...data,
        type: data.videoUrl ? 'video' : 'image', // Ensure type is updated
    };

    return updateDoc(adDoc, updateData);
};

// Delete an ad
export const deleteAd = (adId: string) => {
  if (!adId) {
    throw new Error('Ad ID cannot be empty');
  }
  const adDoc = doc(db, 'ads', adId);
  return deleteDoc(adDoc);
};

// Get a random ad by slot ID (for display in the app)
export const getAdBySlot = async (slotId: string): Promise<Ad | null> => {
    const adsCol = collection(db, 'ads');
    const q = query(adsCol, where('active', '==', true));
    
    try {
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            const ads = querySnapshot.docs
                .map(doc => ({ id: doc.id, ...doc.data() } as Ad))
                .filter(ad => Array.isArray(ad.slotIds) && ad.slotIds.includes(slotId));
            if (ads.length === 0) return null;
            const shuffledAds = shuffleArray(ads);
            return shuffledAds[0]; // Return a random ad from the available ones
        }
        return null;
    } catch (error) {
        console.warn(`Unable to fetch ad for slot ${slotId}:`, error instanceof Error ? error.message : String(error));
        return null;
    }
}
