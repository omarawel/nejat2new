
"use client"

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Diese Seite wurde entfernt. Benutzer werden zum Admin-Dashboard weitergeleitet.
 */
export default function RemovedAutopilotPage() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/admin/dashboard');
    }, [router]);
    
    return null;
}
