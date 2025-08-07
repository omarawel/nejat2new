
"use client"

import { db } from "./firebase";
import { collection, onSnapshot, query, doc, setDoc, Timestamp, orderBy, getDocs, getDoc, updateDoc } from 'firebase/firestore';

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  createdAt: Timestamp;
  subscription?: {
      planId: string;
      status: string;
      current_period_end?: Timestamp;
  }
}

// Get real-time updates for all users
export const getUsers = (callback: (users: UserProfile[]) => void) => {
  const usersCol = collection(db, 'users');
  const q = query(usersCol, orderBy('createdAt', 'desc'));

  const unsubscribe = onSnapshot(q, async (querySnapshot) => {
    const users: UserProfile[] = [];
    for (const userDoc of querySnapshot.docs) {
        const userData = { id: userDoc.id, ...userDoc.data() } as Omit<UserProfile, 'subscription'>;
        
        // Fetch subscription status for each user
        let subscriptionData: UserProfile['subscription'] | null = null;
        try {
            const subDocRef = doc(db, 'users', userDoc.id, 'subscriptions', 'current');
            const subDocSnap = await getDoc(subDocRef);
            if (subDocSnap.exists()) {
                const data = subDocSnap.data();
                subscriptionData = {
                    planId: data.planId,
                    status: data.status,
                    current_period_end: data.current_period_end,
                };
            }
        } catch(e) {
            // Ignore if subcollection doesn't exist
        }

        users.push({
            ...userData,
            subscription: subscriptionData || undefined,
        });
    }
    callback(users);
  }, (error) => {
      console.error("Error fetching users:", error)
      callback([])
  });

  return unsubscribe;
};

// Manually update or create a user's subscription
export const manualUpdateUserSubscription = (userId: string, data: { planId: string; status: 'active' | 'canceled'; endDate: Date }) => {
    if (!userId || !data.planId || !data.status || !data.endDate) {
        throw new Error("User ID, Plan ID, Status, and End Date are required.");
    }

    const subscriptionData = {
        planId: data.planId,
        status: data.status,
        current_period_end: Timestamp.fromDate(data.endDate),
        // Adding a note that this was a manual update
        manualUpdate: true,
        updatedAt: Timestamp.now()
    };

    const subDocRef = doc(db, 'users', userId, 'subscriptions', 'current');
    return setDoc(subDocRef, subscriptionData, { merge: true });
}

// Grant a specific subscription plan to a user for one year, or cancel their current plan.
export const manualUpdateUserSubscriptionPlan = async (userId: string, planId: 'supporter' | 'pro' | 'patron' | null) => {
    const subDocRef = doc(db, 'users', userId, 'subscriptions', 'current');
    
    if (planId === null) {
        // If planId is null, it means we want to cancel the subscription.
        // We set the status to 'canceled' but keep the plan details for historical reference.
        const subDoc = await getDoc(subDocRef);
        if (subDoc.exists()) {
             return updateDoc(subDocRef, {
                status: 'canceled',
                updatedAt: Timestamp.now(),
                manualUpdate: true,
                manualUpdateType: 'cancellation'
             });
        }
        // If no subscription exists, do nothing.
        return;
    }

    // If a planId is provided, grant that plan for one year.
    const endDate = new Date();
    endDate.setFullYear(endDate.getFullYear() + 1);
    
    const subscriptionData = {
        planId: planId,
        status: 'active',
        current_period_end: Timestamp.fromDate(endDate),
        manualUpdate: true,
        manualUpdateType: `upgrade_to_${planId}`,
        updatedAt: Timestamp.now()
    };
    return setDoc(subDocRef, subscriptionData, { merge: true });
}
