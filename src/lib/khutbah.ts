
import { db } from './firebase';
import { doc, onSnapshot, setDoc, getDoc, Timestamp } from 'firebase/firestore';

export interface Khutbah {
    title: string;
    speaker: string;
    date: string;
    summary: string;
    points: string[];
    videoUrl?: string;
    imageUrl?: string | null;
    coverImageUrl?: string | null;
    imageAlt?: string | null;
    updatedAt: Timestamp;
}

const KHUTBAH_DOC_PATH = 'siteContent/weeklyKhutbah';

// Get real-time updates for the weekly khutbah
export const getWeeklyKhutbah = (callback: (khutbah: Khutbah | null) => void) => {
  const docRef = doc(db, KHUTBAH_DOC_PATH);
  const unsubscribe = onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data() as Khutbah);
    } else {
      callback(null);
    }
  }, (error) => {
    console.error("Error fetching weekly khutbah:", error);
    callback(null);
  });

  return unsubscribe;
};

// Get the weekly khutbah once
export const getWeeklyKhutbahOnce = async (): Promise<Khutbah | null> => {
    const docRef = doc(db, KHUTBAH_DOC_PATH);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return docSnap.data() as Khutbah;
    }
    return null;
}

// Update or create the weekly khutbah
export const updateWeeklyKhutbah = (khutbah: Omit<Khutbah, 'updatedAt'>) => {
  const docRef = doc(db, KHUTBAH_DOC_PATH);
  return setDoc(docRef, { 
    ...khutbah,
    updatedAt: Timestamp.now() 
  });
};
