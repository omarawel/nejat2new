
"use client"

import { db } from './firebase';
import { collection, addDoc, onSnapshot, query, doc, deleteDoc, updateDoc, Timestamp, orderBy } from 'firebase/firestore';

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

    createdAt: Timestamp;
}

// Get real-time updates for a content type
export const getDailyContent = (type: DailyContentType, callback: (items: DailyContentItem[]) => void) => {
  const contentCol = collection(db, 'dailyContent', type, 'items');
  const q = query(contentCol, orderBy('createdAt', 'desc'));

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
