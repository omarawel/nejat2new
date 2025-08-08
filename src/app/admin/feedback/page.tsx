
"use client"

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminFeedbackPage() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/admin/contact');
    }, [router]);
    
    return null;
}
