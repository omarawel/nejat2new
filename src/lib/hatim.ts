import { db, handleFirestoreError, OperationType } from './firebase';
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  doc,
  updateDoc,
  Timestamp,
  orderBy,
  getDoc,
  where,
} from 'firebase/firestore';

export interface Juz {
  id: number;
  assignedTo: string | null;
}

export interface HatimGroup {
  id: string;
  title: string;
  description: string;
  juzs: Juz[];
  createdAt: Timestamp;
}

// Get real-time updates for all hatim groups
export const getHatimGroups = (callback: (groups: HatimGroup[]) => void) => {
  const path = 'hatimGroups';
  const groupsCol = collection(db, path);
  const q = query(groupsCol, where('createdAt', '>', Timestamp.fromMillis(0)), orderBy('createdAt', 'desc'));

  const unsubscribe = onSnapshot(
    q,
    (querySnapshot) => {
      const groups: HatimGroup[] = [];
      querySnapshot.forEach((d) => {
        groups.push({ id: d.id, ...d.data() } as HatimGroup);
      });
      callback(groups);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );

  return unsubscribe;
};

// Create a new hatim group
export const createHatimGroup = async (title: string, description: string) => {
  const path = 'hatimGroups';
  const groupsCol = collection(db, path);
  const initialJuzs: Juz[] = Array.from({ length: 30 }, (_, i) => ({
    id: i + 1,
    assignedTo: null,
  }));
  try {
    return await addDoc(groupsCol, {
      title,
      description,
      juzs: initialJuzs,
      createdAt: Timestamp.now(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

// Assign a Juz to a user
export const takeJuz = async (
  groupId: string,
  juzId: number,
  userName: string
) => {
  const path = `hatimGroups/${groupId}`;
  const groupRef = doc(db, 'hatimGroups', groupId);
  try {
    const docSnap = await getDoc(groupRef);

    if (docSnap.exists()) {
      const groupData = docSnap.data() as Omit<HatimGroup, 'id'>;
      const newJuzs = groupData.juzs.map((juz) => {
        if (juz.id === juzId && !juz.assignedTo) {
          return { ...juz, assignedTo: userName };
        }
        return juz;
      });

      const currentJuz = groupData.juzs.find((j) => j.id === juzId);
      if (currentJuz && !currentJuz.assignedTo) {
        return await updateDoc(groupRef, { juzs: newJuzs });
      } else {
        throw new Error('Juz is already taken.');
      }
    } else {
      throw new Error('Group not found.');
    }
  } catch (error) {
    if (error instanceof Error && (error.message === 'Juz is already taken.' || error.message === 'Group not found.')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

// Release a Juz
export const releaseJuz = async (groupId: string, juzId: number) => {
  const path = `hatimGroups/${groupId}`;
  const groupRef = doc(db, 'hatimGroups', groupId);
  try {
    const docSnap = await getDoc(groupRef);
    if (docSnap.exists()) {
      const groupData = docSnap.data() as Omit<HatimGroup, 'id'>;
      const newJuzs = groupData.juzs.map((juz) => {
        if (juz.id === juzId) {
          return { ...juz, assignedTo: null };
        }
        return juz;
      });
      return await updateDoc(groupRef, { juzs: newJuzs });
    } else {
      throw new Error('Group not found.');
    }
  } catch (error) {
    if (error instanceof Error && error.message === 'Group not found.') {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};
