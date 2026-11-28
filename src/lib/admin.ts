import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { doc, getDoc, writeBatch, updateDoc } from 'firebase/firestore';

const BOOTSTRAPPED_ADMIN_EMAIL = 'omerawel7@gmail.com';

// Checks for bootstrapped verified admin email or `isAdmin: true` on the user's Firestore doc.
export const isAdmin = async (uid: string | null): Promise<boolean> => {
  if (!uid) {
    return false;
  }

  const currentUser = auth.currentUser;
  if (
    currentUser &&
    currentUser.uid === uid &&
    currentUser.email === BOOTSTRAPPED_ADMIN_EMAIL &&
    currentUser.emailVerified
  ) {
    return true;
  }

  const path = `users/${uid}`;
  try {
    const userDocRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userDocRef);

    if (userDoc.exists() && userDoc.data().isAdmin === true) {
      return true;
    }

    return false;
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
};

export const approveAmbassador = async (applicationId: string, userId: string) => {
  const batch = writeBatch(db);

  const applicationRef = doc(db, 'ambassadorApplications', applicationId);
  batch.update(applicationRef, { status: 'approved' });

  const referralCode = `${userId.substring(0, 5)}${Date.now().toString().slice(-4)}`;

  const userAmbassadorRef = doc(db, 'users', userId, 'private', 'ambassador');
  batch.set(
    userAmbassadorRef,
    {
      isAmbassador: true,
      status: 'approved',
      applicationId,
      referralCode,
      createdAt: new Date(),
    },
    { merge: true }
  );

  const userRef = doc(db, 'users', userId);
  batch.update(userRef, { isAmbassador: true });

  try {
    await batch.commit();
    return { referralCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `ambassadorApplications/${applicationId}`);
  }
};

export const rejectAmbassador = async (applicationId: string) => {
  const path = `ambassadorApplications/${applicationId}`;
  const applicationRef = doc(db, 'ambassadorApplications', applicationId);
  try {
    await updateDoc(applicationRef, { status: 'rejected' });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};
