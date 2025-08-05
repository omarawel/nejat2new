
"use client"

import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { canAccessFeature, FeatureKey } from '@/lib/user-usage';

interface UserAccess {
    loading: boolean;
    hasAccess: boolean;
    user: ReturnType<typeof useAuthState>[0];
}

export function useUserAccess(featureKey: FeatureKey): UserAccess {
    const [user, authLoading] = useAuthState(auth);
    const [hasAccess, setHasAccess] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAccess = async () => {
            if (authLoading) return;
            setLoading(true);
            const access = await canAccessFeature(user?.uid || null, featureKey);
            setHasAccess(access);
            setLoading(false);
        };

        checkAccess();
    }, [user, authLoading, featureKey]);

    return { loading: authLoading || loading, hasAccess, user };
}
