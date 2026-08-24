
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Diese Seite ist deaktiviert.
 */
export default function RemovedPage() {
  const router = useRouter();
  
  useEffect(() => {
    router.replace('/quran');
  }, [router]);

  return null;
}
