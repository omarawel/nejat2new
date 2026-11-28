import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { doc, setDoc, onSnapshot, Timestamp } from 'firebase/firestore';

export interface DashboardConfig {
  selectedTools: string[];
  updatedAt?: Timestamp;
}

// Get real-time updates for a user's dashboard configuration
export const getUserDashboard = (
  userId: string,
  callback: (config: DashboardConfig | null) => void,
  isAdmin: boolean = false
) => {
  if (!userId) {
    callback({ selectedTools: [] });
    return () => {};
  }
  const collectionName = isAdmin ? 'admin' : 'config';
  const path = `users/${userId}/${collectionName}/dashboard`;
  const docRef = doc(db, 'users', userId, collectionName, 'dashboard');

  const unsubscribe = onSnapshot(
    docRef,
    (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data() as DashboardConfig);
      } else {
        callback({ selectedTools: [] });
      }
    },
    (error) => {
      if (!auth.currentUser || auth.currentUser.uid !== userId) return;
      handleFirestoreError(error, OperationType.GET, path);
    }
  );

  return unsubscribe;
};

// Update or create a user's dashboard configuration
export const updateUserDashboard = async (
  userId: string,
  config: DashboardConfig,
  isAdmin: boolean = false
) => {
  if (!userId) {
    throw new Error('User ID cannot be empty');
  }
  const collectionName = isAdmin ? 'admin' : 'config';
  const path = `users/${userId}/${collectionName}/dashboard`;
  const docRef = doc(db, 'users', userId, collectionName, 'dashboard');
  try {
    return await setDoc(
      docRef,
      {
        ...config,
        updatedAt: Timestamp.now(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};
