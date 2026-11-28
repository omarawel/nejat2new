import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  doc,
  deleteDoc,
  Timestamp,
} from 'firebase/firestore';

export interface Favorite {
  id: string;
  text: string;
  createdAt: Timestamp;
}

// Add a new favorite for a user
export const addFavorite = async (userId: string, text: string) => {
  if (!userId || !text.trim()) {
    throw new Error('User ID and text cannot be empty');
  }
  const path = `users/${userId}/favorites`;
  const favoritesCol = collection(db, 'users', userId, 'favorites');
  try {
    return await addDoc(favoritesCol, {
      text: text,
      createdAt: Timestamp.now(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

// Get real-time updates for a user's favorites
export const getFavorites = (
  userId: string,
  callback: (favorites: Favorite[]) => void
) => {
  if (!userId) {
    callback([]);
    return () => {};
  }
  const path = `users/${userId}/favorites`;
  const favoritesCol = collection(db, 'users', userId, 'favorites');
  const q = query(favoritesCol);

  const unsubscribe = onSnapshot(
    q,
    (querySnapshot) => {
      const favorites: Favorite[] = [];
      querySnapshot.forEach((d) => {
        favorites.push({ id: d.id, ...d.data() } as Favorite);
      });
      favorites.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0)
      );
      callback(favorites);
    },
    (error) => {
      if (!auth.currentUser || auth.currentUser.uid !== userId) return;
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );

  return unsubscribe;
};

// Delete a favorite
export const deleteFavorite = async (userId: string, favoriteId: string) => {
  if (!userId || !favoriteId) {
    throw new Error('User ID and Favorite ID cannot be empty');
  }
  const path = `users/${userId}/favorites/${favoriteId}`;
  const favoriteDoc = doc(db, 'users', userId, 'favorites', favoriteId);
  try {
    return await deleteDoc(favoriteDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};
