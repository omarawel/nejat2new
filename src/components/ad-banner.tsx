
"use client"

import { useEffect, useState } from 'react';
import { getAdBySlot, type Ad } from '@/lib/ads';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '@/lib/firebase';
import { getUserSubscription } from '@/lib/user-usage';
import { isAdmin } from '@/lib/admin';
import { transformDropboxUrl } from '@/lib/utils';
import { doc, onSnapshot } from 'firebase/firestore';

interface AdBannerProps {
  slotId: string;
  className?: string;
}

export function AdBanner({ slotId, className }: AdBannerProps) {
  const [user, loadingAuth] = useAuthState(auth);
  const [ad, setAd] = useState<Ad | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [globalAdsEnabled, setGlobalAdsEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    // 1. Listen to global site settings for ads toggle
    const unsubSettings = onSnapshot(doc(db, 'config', 'siteSettings'), (snap) => {
        if (snap.exists()) {
            setGlobalAdsEnabled(snap.data().adsEnabled !== false);
        } else {
            setGlobalAdsEnabled(true);
        }
    });

    return () => unsubSettings();
  }, []);

  useEffect(() => {
    const checkAndFetchAd = async () => {
      // Wait for settings and auth to be initialized
      if (globalAdsEnabled === null || loadingAuth) return;

      // If ads are globally disabled, stop immediately
      if (globalAdsEnabled === false) {
          setIsLoading(false);
          return;
      }

      let userIsAdFree = false;
      if (user) {
        try {
          const [userIsAdmin, subscription] = await Promise.all([
            isAdmin(user.uid),
            getUserSubscription(user.uid)
          ]);
          if (userIsAdmin || (subscription?.status === 'active' && (subscription.planId === 'pro' || subscription.planId === 'patron'))) {
            userIsAdFree = true;
          }
        } catch (error) {
          console.error("Error checking user ad-free status:", error);
        }
      }

      if (userIsAdFree) {
        setIsLoading(false);
        return;
      }

      try {
        const fetchedAd = await getAdBySlot(slotId);
        setAd(fetchedAd);
      } catch (error) {
        console.error(`Error fetching ad for slot ${slotId}:`, error);
      } finally {
        setIsLoading(false);
      }
    };
    
    checkAndFetchAd();
  }, [slotId, user, loadingAuth, globalAdsEnabled]);

  // 1. If we know ads are disabled, show absolutely nothing
  if (globalAdsEnabled === false) return null;

  // 2. While loading settings or ad data, only show skeleton IF ads are actually enabled
  if (globalAdsEnabled === null || isLoading) {
      if (globalAdsEnabled === true) {
          return <div className={className}><Skeleton className="w-full h-28" /></div>;
      }
      return null;
  }

  // 3. Final safety check
  if (!ad) return null;

  const mediaUrl = ad.type === 'video' ? ad.videoUrl : ad.imageUrl;
  const transformedUrl = transformDropboxUrl(mediaUrl || undefined);

  return (
    <div className={className}>
        <Card className="bg-muted/50 overflow-hidden border-dashed border-primary/20">
             <CardContent className="p-4 flex items-center gap-4">
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 bg-muted rounded-md overflow-hidden">
                   {ad.type === 'video' && transformedUrl ? (
                        <video 
                            key={transformedUrl}
                            src={transformedUrl}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full h-full object-cover"
                        />
                   ) : ad.type === 'image' && transformedUrl ? (
                        <Image 
                            src={transformedUrl}
                            alt={ad.title}
                            fill
                            className="object-contain"
                            unoptimized
                        />
                   ) : null}
                </div>
                <div className="text-left flex-grow">
                    <h4 className="font-bold text-base">{ad.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1 mb-2 line-clamp-2">{ad.description}</p>
                    <Button asChild size="sm" variant="outline">
                        <Link href={ad.linkUrl} target="_blank" rel="noopener noreferrer">
                            {ad.actionButtonText}
                        </Link>
                    </Button>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
