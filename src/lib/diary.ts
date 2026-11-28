import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  doc,
  deleteDoc,
  updateDoc,
  Timestamp,
  orderBy,
} from 'firebase/firestore';

export interface DiaryEntry {
  id?: string;
  title: string;
  content: string;
  createdAt: Timestamp;
}

// Add a new diary entry
export const addDiaryEntry = async (
  userId: string,
  entry: Omit<DiaryEntry, 'id' | 'createdAt'>
) => {
  if (!userId) throw new Error('User ID is required.');
  const path = `users/${userId}/diaryEntries`;
  const entriesCol = collection(db, 'users', userId, 'diaryEntries');
  try {
    return await addDoc(entriesCol, {
      ...entry,
      createdAt: Timestamp.now(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

// Get real-time updates for all diary entries
export const getDiaryEntries = (
  userId: string,
  callback: (entries: DiaryEntry[]) => void
) => {
  if (!userId) {
    callback([]);
    return () => {};
  }
  const path = `users/${userId}/diaryEntries`;
  const entriesCol = collection(db, 'users', userId, 'diaryEntries');
  const q = query(entriesCol, orderBy('createdAt', 'desc'));

  const unsubscribe = onSnapshot(
    q,
    (querySnapshot) => {
      const entries: DiaryEntry[] = [];
      querySnapshot.forEach((d) => {
        entries.push({ id: d.id, ...d.data() } as DiaryEntry);
      });
      callback(entries);
    },
    (error) => {
      if (!auth.currentUser || auth.currentUser.uid !== userId) return;
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );

  return unsubscribe;
};

// Update a diary entry
export const updateDiaryEntry = async (
  userId: string,
  entryId: string,
  data: Partial<Omit<DiaryEntry, 'id' | 'createdAt'>>
) => {
  if (!userId || !entryId) {
    throw new Error('User ID and Entry ID are required for update.');
  }
  const path = `users/${userId}/diaryEntries/${entryId}`;
  const entryDoc = doc(db, 'users', userId, 'diaryEntries', entryId);
  try {
    return await updateDoc(entryDoc, data);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

// Delete a diary entry
export const deleteDiaryEntry = async (userId: string, entryId: string) => {
  if (!userId || !entryId) {
    throw new Error('User ID and Entry ID cannot be empty');
  }
  const path = `users/${userId}/diaryEntries/${entryId}`;
  const entryDoc = doc(db, 'users', userId, 'diaryEntries', entryId);
  try {
    return await deleteDoc(entryDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};
