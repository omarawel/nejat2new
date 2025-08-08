
import { db } from './firebase';
import { doc, getDoc, collection, writeBatch, query, where, getDocs, updateDoc } from 'firebase/firestore';

// This function now checks for an `isAdmin` field in a user's document
// in the 'users' collection. This is more flexible than a hardcoded list.
export const isAdmin = async (uid: string | null): Promise<boolean> => {
    if (!uid) {
        return false;
    }
    
    try {
        const userDocRef = doc(db, 'users', uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists() && userDoc.data().isAdmin === true) {
            return true;
        }
        
        return false;
    } catch (error) {
        console.error("Error checking admin status:", error);
        return false;
    }
}

export const approveAmbassador = async (applicationId: string, userId: string) => {
    const batch = writeBatch(db);

    // 1. Update the application status
    const applicationRef = doc(db, 'ambassadorApplications', applicationId);
    batch.update(applicationRef, { status: 'approved' });

    // 2. Generate a unique referral code
    const referralCode = `${userId.substring(0, 5)}${Date.now().toString().slice(-4)}`;

    // 3. Update the user's private subcollection
    const userAmbassadorRef = doc(db, 'users', userId, 'private', 'ambassador');
    batch.set(userAmbassadorRef, {
        isAmbassador: true,
        status: 'approved',
        applicationId: applicationId,
        referralCode: referralCode,
        createdAt: new Date(),
    }, { merge: true });
    
    // Also set isAmbassador on the main user doc for easier public checks if needed
    const userRef = doc(db, 'users', userId);
    batch.update(userRef, { isAmbassador: true });


    await batch.commit();
    return { referralCode };
}

export const rejectAmbassador = async (applicationId: string) => {
    const applicationRef = doc(db, 'ambassadorApplications', applicationId);
    await updateDoc(applicationRef, { status: 'rejected' });
}
