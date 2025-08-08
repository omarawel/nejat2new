
"use client"

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Construction } from 'lucide-react';
import Link from 'next/link';

export default function AdAnalyticsPage() {
    const router = useRouter();

    // Redirect to the main admin dashboard as this feature is not yet implemented.
    // This prevents showing an "under construction" page.
    useEffect(() => {
        router.replace('/admin/dashboard');
    }, [router]);
    
    // Return null or a loader while redirecting
    return null;
}
