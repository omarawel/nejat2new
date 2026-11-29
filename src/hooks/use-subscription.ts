
"use client"

import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { subscribeToUserSubscription, type UserSubscription } from '@/lib/user-usage';

export function useSubscription() {
    const [user, loadingAuth] = useAuthState(auth);
    const [subscription, setSubscription] = useState<UserSubscription | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (loadingAuth) return;

        if (!user) {
            setSubscription(null);
            setLoading(false);
            return;
        }

        const unsubscribe = subscribeToUserSubscription(user.uid, (sub) => {
            setSubscription(sub);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user, loadingAuth]);

    const isActive = subscription?.status === 'active' || subscription?.status === 'trialing';
    const isPro = isActive && (subscription?.planId === 'pro' || subscription?.planId === 'patron');
    const isSupporter = isActive && subscription?.planId === 'supporter';

    return { subscription, isActive, isPro, isSupporter, loading: loadingAuth || loading };
}
