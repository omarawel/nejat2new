
import { db } from './firebase';
import { doc, getDoc, setDoc, Timestamp, increment, onSnapshot } from 'firebase/firestore';
import { getActiveSubscriptionPlansOnce, type SubscriptionPlan } from './subscriptions';
import { isAdmin } from './admin';
import { allTools } from './tools';
import { DYNAMIC_STRIPE_PLANS, isValidPlanId } from './stripe-plans';


export interface UserUsage {
  aiRequestCount: number;
  lastRequestDate: Timestamp;
}

export interface UserSubscription {
    planId: string;
    status: 'active' | 'trialing' | 'canceled' | 'past_due' | 'incomplete' | 'unpaid';
    interval?: 'month' | 'year';
    stripeCustomerId?: string | null;
    stripeSubscriptionId?: string;
    cancelAtPeriodEnd?: boolean;
    current_period_end: Timestamp;
}

export interface UserQuota {
    limit: number;
    remaining: number;
}

export type FeatureKey = (typeof allTools)[number]['key'] | 'text_to_speech' | 'quranic_emotion';

const FREE_TIER_LIMIT = 3;

const isSubscriptionActive = (sub: UserSubscription | null): boolean => {
    return !!sub && (sub.status === 'active' || sub.status === 'trialing');
};

const getPlanAiLimit = (planId: string, allPlans: SubscriptionPlan[]): number => {
    const firestorePlan = allPlans.find(p => p.id === planId);
    if (firestorePlan && typeof firestorePlan.aiRequestLimit === 'number') {
        return firestorePlan.aiRequestLimit;
    }
    if (isValidPlanId(planId)) {
        return DYNAMIC_STRIPE_PLANS[planId].aiRequestLimit;
    }
    return FREE_TIER_LIMIT;
};

let cachedPlans: SubscriptionPlan[] = [];
const getPlans = async (): Promise<SubscriptionPlan[]> => {
    if (cachedPlans.length === 0) {
       cachedPlans = await getActiveSubscriptionPlansOnce();
    }
    return cachedPlans;
}

const getSessionRequests = (): number => {
    if (typeof window === 'undefined') return 0;
    try {
        return parseInt(sessionStorage.getItem('freeRequests') || '0', 10) || 0;
    } catch {
        return 0;
    }
};

const setSessionRequests = (count: number) => {
    if (typeof window === 'undefined') return;
    try {
        sessionStorage.setItem('freeRequests', String(count));
    } catch {
        // Ignore storage restrictions in embedded iframes
    }
};

// Get a user's current subscription status from the `subscriptions` subcollection
export const getUserSubscription = async (userId: string): Promise<UserSubscription | null> => {
    if (!userId) return null;
    const subDocRef = doc(db, 'users', userId, 'subscriptions', 'current');
    
    try {
        const docSnap = await getDoc(subDocRef);
        if (docSnap.exists()) {
            return docSnap.data() as UserSubscription;
        }
    } catch (error) {
        console.error("Error fetching user subscription:", error);
    }

    return null;
}

// Real-time listener for user subscription
export const subscribeToUserSubscription = (userId: string, callback: (sub: UserSubscription | null) => void) => {
    const subDocRef = doc(db, 'users', userId, 'subscriptions', 'current');
    return onSnapshot(subDocRef, (docSnap) => {
        if (docSnap.exists()) {
            callback(docSnap.data() as UserSubscription);
        } else {
            callback(null);
        }
    }, (error) => {
        console.error("Error listening to subscription updates:", error);
        callback(null);
    });
};

// Get a user's current AI usage stats
export const getUserUsage = async (userId: string): Promise<UserUsage> => {
    try {
        const usageDocRef = doc(db, 'users', userId, 'usage', 'ai');
        const docSnap = await getDoc(usageDocRef);
        if (docSnap.exists()) {
            return docSnap.data() as UserUsage;
        }
    } catch (error) {
        console.warn("Error fetching user usage:", error);
    }
    // Default usage if none exists
    return {
        aiRequestCount: 0,
        lastRequestDate: Timestamp.fromMillis(0),
    };
}


// This is the main function to check and update a user's quota
export const checkAndDecrementQuota = async (userId: string | null): Promise<{ success: boolean; quota: UserQuota }> => {
    if (userId && await isAdmin(userId)) {
        return { success: true, quota: { limit: Infinity, remaining: Infinity } };
    }
    
    if (!userId) {
        const sessionRequests = getSessionRequests();
        const quota = { limit: FREE_TIER_LIMIT, remaining: FREE_TIER_LIMIT - sessionRequests };

        if (quota.remaining <= 0) {
            return { success: false, quota };
        }
        
        setSessionRequests(sessionRequests + 1);
        return { success: true, quota: { ...quota, remaining: quota.remaining - 1 } };
    }

    const allPlans = await getPlans();
    const subscription = await getUserSubscription(userId);
    const usage = await getUserUsage(userId);
    const now = new Date();
    
    let limit = FREE_TIER_LIMIT; 

    if (isSubscriptionActive(subscription) && subscription) {
        limit = getPlanAiLimit(subscription.planId, allPlans);
    }

    const lastRequestDate =
      usage.lastRequestDate && typeof usage.lastRequestDate.toDate === 'function'
        ? usage.lastRequestDate.toDate()
        : new Date(0);
    let currentCount = usage.aiRequestCount || 0;

    if (now.getMonth() !== lastRequestDate.getMonth() || now.getFullYear() !== lastRequestDate.getFullYear()) {
        currentCount = 0;
    }
    
    const remaining = limit - currentCount;

    if (remaining <= 0) {
        return { success: false, quota: { limit, remaining: 0 } };
    }
    
    const usageDocRef = doc(db, 'users', userId, 'usage', 'ai');
    await setDoc(usageDocRef, {
        aiRequestCount: increment(1),
        lastRequestDate: Timestamp.now()
    }, { merge: true });

    return { success: true, quota: { limit, remaining: remaining - 1 } };
}

// Get only the user's quota without decrementing it
export const getUserQuota = async (userId: string | null): Promise<UserQuota> => {
     if (!userId) {
        const sessionRequests = getSessionRequests();
        return { limit: FREE_TIER_LIMIT, remaining: Math.max(0, FREE_TIER_LIMIT - sessionRequests) };
    }

    if (await isAdmin(userId)) {
        return { limit: Infinity, remaining: Infinity };
    }

    const allPlans = await getPlans();
    const subscription = await getUserSubscription(userId);
    const usage = await getUserUsage(userId);
    const now = new Date();

    let limit = FREE_TIER_LIMIT;
    
    if (isSubscriptionActive(subscription) && subscription) {
        limit = getPlanAiLimit(subscription.planId, allPlans);
    }
    
    const lastRequestDate =
      usage.lastRequestDate && typeof usage.lastRequestDate.toDate === 'function'
        ? usage.lastRequestDate.toDate()
        : new Date(0);
    let currentCount = usage.aiRequestCount || 0;

    if (now.getMonth() !== lastRequestDate.getMonth() || now.getFullYear() !== lastRequestDate.getFullYear()) {
        currentCount = 0;
    }

    return { limit, remaining: Math.max(0, limit - currentCount) };
}

// Check for specific feature access
export const canAccessFeature = async (userId: string | null, featureKey: FeatureKey): Promise<boolean> => {
    if (featureKey === 'text_to_speech' || featureKey === 'quranic_emotion') {
        if (!userId) return false;
        if (await isAdmin(userId)) return true;
        const subscription = await getUserSubscription(userId);
        return isSubscriptionActive(subscription);
    }

    const feature = allTools.find(tool => tool.key === featureKey);

    if (!feature || feature.type !== 'pro') {
        return true;
    }
    
    if (!userId) return false;
    
    if (await isAdmin(userId)) return true;

    const subscription = await getUserSubscription(userId);
    if (!isSubscriptionActive(subscription) || !subscription) return false;

    return subscription.planId === 'pro' || subscription.planId === 'patron';
};
