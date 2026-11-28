
import { db } from './firebase';
import { collection, onSnapshot, query, doc, deleteDoc, updateDoc, Timestamp, orderBy, setDoc, where, getDocs } from 'firebase/firestore';

export interface SubscriptionPlan {
  id: string;
  name: string;
  description?: string;
  price: string;
  features: string[];
  priceIds: {
    monthly: string | null;
    yearly: string | null;
  }
  stripeLinks: {
    monthly: string | null;
    yearly: string | null;
  }
  aiRequestLimit: number;
  active: boolean; 
  createdAt: Timestamp; 
}

// Get real-time updates for all subscription plans
export const getSubscriptionPlans = (callback: (plans: SubscriptionPlan[]) => void) => {
  const plansCol = collection(db, 'subscriptionPlans');
  const q = query(plansCol, orderBy('createdAt', 'asc'));

  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const plans: SubscriptionPlan[] = [];
    querySnapshot.forEach((doc) => {
        plans.push({ id: doc.id, ...doc.data() } as SubscriptionPlan);
    });
     // Manually sort by a predefined order
    const order = ['supporter', 'pro', 'patron', 'enterprise'];
    plans.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

    callback(plans);
  }, (error) => {
      console.error("Error fetching subscription plans:", error)
      callback([])
  });

  return unsubscribe;
};

// Get active subscription plans once (safe for non-admin users per Firestore rules)
export const getActiveSubscriptionPlansOnce = async (): Promise<SubscriptionPlan[]> => {
  try {
    const plansCol = collection(db, 'subscriptionPlans');
    const q = query(plansCol, where('active', '==', true));
    const snap = await getDocs(q);
    const plans: SubscriptionPlan[] = [];
    snap.forEach((d) => {
      plans.push({ id: d.id, ...d.data() } as SubscriptionPlan);
    });
    const order = ['supporter', 'pro', 'patron', 'enterprise'];
    plans.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    return plans;
  } catch (error) {
    console.error("Error fetching active subscription plans:", error);
    return [];
  }
};

// Add a new subscription plan
export const addSubscriptionPlan = (id: string, plan: Omit<SubscriptionPlan, 'id' | 'createdAt' | 'priceIds' | 'stripeLinks'> & { priceIds?: any, stripeLinks?: any }) => {
  if (!id || !plan.name || !plan.price) {
    throw new Error('Plan data is incomplete');
  }
  const plansCol = collection(db, 'subscriptionPlans');
  
  return setDoc(doc(plansCol, id), {
    ...plan,
    priceIds: plan.priceIds || { monthly: null, yearly: null },
    stripeLinks: plan.stripeLinks || { monthly: null, yearly: null },
    createdAt: Timestamp.now(),
  });
};

// Update an existing subscription plan
export const updateSubscriptionPlan = (planId: string, data: Partial<Omit<SubscriptionPlan, 'id' | 'createdAt'>>) => {
    if (!planId) {
        throw new Error("Plan ID is required for update.");
    }
    const planDoc = doc(db, 'subscriptionPlans', planId);
    return updateDoc(planDoc, data);
};

// Delete a subscription plan
export const deleteSubscriptionPlan = (planId: string) => {
  if (!planId) {
    throw new Error('Plan ID cannot be empty');
  }
  const planDoc = doc(db, 'subscriptionPlans', planId);
  return deleteDoc(planDoc);
};

