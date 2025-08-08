
"use client"

import { db } from './firebase';
import { collection, addDoc, onSnapshot, query, doc, deleteDoc, updateDoc, Timestamp, orderBy, where, limit, getDocs } from 'firebase/firestore';

export type DailyContentType = 'verse' | 'hadith' | 'prophet-post' | 'quote';

export interface DailyContentItem {
    id?: string;
    // Common fields
    text_de: string;
    text_en: string;
    // Verse specific
    arabic?: string;
    surah_de?: string;
    surah_en?: string;
    reference?: string;
    // Hadith/Quote specific
    author_de?: string;
    author_en?: string;
    // Prophet-post specific
    title_de?: string;
    title_en?: string;
    content_de?: string;
    content_en?: string;
    source_de?: string;
    source_en?: string;
    
    publishDate: Timestamp;
    createdAt: Timestamp;
}

// Get real-time updates for all content items of a type
export const getDailyContent = (type: DailyContentType, callback: (items: DailyContentItem[]) => void) => {
  const contentCol = collection(db, 'dailyContent', type, 'items');
  const q = query(contentCol, orderBy('publishDate', 'desc'));

  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const items: DailyContentItem[] = [];
    querySnapshot.forEach((doc) => {
      items.push({ id: doc.id, ...doc.data() } as DailyContentItem);
    });
    callback(items);
  }, (error) => {
      console.error(`Error fetching daily content for ${type}:`, error);
      callback([]);
  });

  return unsubscribe;
};

// Get the content item for today
export const getTodaysContent = async (type: DailyContentType): Promise<DailyContentItem | null> => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayTimestamp = Timestamp.fromDate(today);
    const tomorrowTimestamp = Timestamp.fromDate(tomorrow);

    const contentCol = collection(db, 'dailyContent', type, 'items');
    const q = query(contentCol, 
        where('publishDate', '>=', todayTimestamp),
        where('publishDate', '<', tomorrowTimestamp),
        limit(1)
    );
    
    try {
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            const doc = querySnapshot.docs[0];
            return { id: doc.id, ...doc.data() } as DailyContentItem;
        } else {
             // Fallback: get the most recent item if nothing is scheduled for today
            const fallbackQuery = query(contentCol, orderBy('publishDate', 'desc'), limit(1));
            const fallbackSnapshot = await getDocs(fallbackQuery);
            if (!fallbackSnapshot.empty) {
                const doc = fallbackSnapshot.docs[0];
                return { id: doc.id, ...doc.data() } as DailyContentItem;
            }
        }
        return null;
    } catch (error) {
        console.error(`Error fetching today's content for ${type}:`, error);
        return null;
    }
}


// Add a new content item
export const addDailyContent = (type: DailyContentType, item: Omit<DailyContentItem, 'id' | 'createdAt'>) => {
    const contentCol = collection(db, 'dailyContent', type, 'items');
    return addDoc(contentCol, { ...item, createdAt: Timestamp.now() });
}

// Update an existing content item
export const updateDailyContent = (type: DailyContentType, itemId: string, data: Partial<Omit<DailyContentItem, 'id' | 'createdAt'>>) => {
    const itemDoc = doc(db, 'dailyContent', type, 'items', itemId);
    return updateDoc(itemDoc, data);
}

// Delete a content item
export const deleteDailyContent = (type: DailyContentType, itemId: string) => {
    const itemDoc = doc(db, 'dailyContent', type, 'items', itemId);
    return deleteDoc(itemDoc);
}
