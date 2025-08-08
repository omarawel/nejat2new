
"use client"

import { db } from './firebase';
import { collection, addDoc, onSnapshot, query, doc, deleteDoc, updateDoc, Timestamp, orderBy, where } from 'firebase/firestore';

export interface Ad {
  id: string;
  slotIds: string[];
  title: string;
  description: string;
  type: 'image' | 'video';
  imageUrl?: string | null;
  videoUrl?: string | null;
  linkUrl: string;
  actionButtonText: string;
  createdAt: Timestamp;
}

// Get real-time updates for all ads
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
  if (!ad.slotIds || ad.slotIds.length === 0) {
    throw new Error('Ad must have at least one slot ID.');
  }
   if (!ad.linkUrl || !ad.actionButtonText || !ad.title) {
    throw new Error('Title, link URL, and button text are required.');
  }
   if (ad.type === 'image' && !ad.imageUrl) {
    throw new Error('Image ad must have an image URL.');
  }
  if (ad.type === 'video' && !ad.videoUrl) {
    throw new Error('Video ad must have a video URL.');
  }

  const adsCol = collection(db, 'ads');
  return addDoc(adsCol, {
    ...ad,
    createdAt: Timestamp.now(),
  });
};


// Update an existing ad
export const updateAd = (adId: string, data: Partial<Omit<Ad, 'id' | 'createdAt'>>) => {
    if (!adId) {
        throw new Error("Ad ID is required for update.");
    }
    const adDoc = doc(db, 'ads', adId);
    
    const updateData: Record<string, any> = { ...data };

    // Ensure that if the type changes, the other media URL is cleared.
    if (data.type === 'image') {
        updateData.videoUrl = null;
    } else if (data.type === 'video') {
        updateData.imageUrl = null;
    }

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

// Get a single ad by slot ID (for display in the app)
export const getAdBySlot = (slotId: string, callback: (ad: Ad | null) => void) => {
    const adsCol = collection(db, 'ads');
    const q = query(adsCol, where('slotIds', 'array-contains', slotId));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        if (!querySnapshot.empty) {
            // If multiple ads match, we'll just take the first one for simplicity.
            // You could implement logic to rotate them.
            const adDoc = querySnapshot.docs[0];
            callback({ id: adDoc.id, ...adDoc.data() } as Ad);
        } else {
            callback(null);
        }
    }, (error) => {
        console.error(`Error fetching ad for slot ${slotId}:`, error);
        callback(null);
    });

    return unsubscribe;
}
