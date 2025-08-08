
"use client"

import { useEffect, useState } from 'react';
import { getAdBySlot, type Ad } from '@/lib/ads';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { getUserSubscription } from '@/lib/user-usage';
import { isAdmin } from '@/lib/admin';

interface AdBannerProps {
  slotId: string;
  className?: string;
}

const transformDropboxUrl = (url?: string): string => {
    if (!url) return "https://placehold.co/100x50.png"; // Return a placeholder if no URL
    try {
        const urlObject = new URL(url);
        // Handle www.dropbox.com?dl=0 links
        if (urlObject.hostname.includes('www.dropbox.com')) {
            urlObject.searchParams.set('raw', '1');
            return urlObject.toString().replace('www.dropbox.com', 'dl.dropboxusercontent.com');
        }
        // Handle dl.dropboxusercontent.com links (already direct)
        return url;
    } catch (e) {
        console.error("Invalid URL for transformation:", url);
        return url; // Return original URL if it's invalid
    }
};


export function AdBanner({ slotId, className }: AdBannerProps) {
  const [user, loadingAuth] = useAuthState(auth);
  const [ad, setAd] = useState<Ad | null>(null);
  const [loadingAd, setLoadingAd] = useState(true);
  const [shouldShowAd, setShouldShowAd] = useState(false);

  useEffect(() => {
    const checkSubscriptionAndFetchAd = async () => {
        if (loadingAuth) {
            // Wait until authentication state is resolved
            return;
        }

        let hasAdFreePlan = false;
        if (user) {
            const userIsAdmin = await isAdmin(user.uid);
            if (userIsAdmin) {
                hasAdFreePlan = true;
            } else {
                const subscription = await getUserSubscription(user.uid);
                if (subscription?.status === 'active' && (subscription.planId === 'pro' || subscription.planId === 'patron')) {
                    hasAdFreePlan = true;
                }
            }
        }

        if (hasAdFreePlan) {
            setShouldShowAd(false);
            setLoadingAd(false);
            return;
        }

        // If user is not logged in, or has no ad-free plan, fetch and show the ad
        setShouldShowAd(true);
        const unsubscribe = getAdBySlot(slotId, (fetchedAd) => {
          setAd(fetchedAd);
          setLoadingAd(false);
        });

        return () => unsubscribe();
    };
    
    checkSubscriptionAndFetchAd();

  }, [slotId, user, loadingAuth]);

  if (loadingAuth) {
      return <Skeleton className="w-full h-28" />;
  }

  if (!shouldShowAd) {
      return null;
  }
  
  if (loadingAd) {
    return <Skeleton className="w-full h-28" />;
  }

  if (!ad) {
    return null;
  }

  const mediaUrl = ad.type === 'video' ? transformDropboxUrl(ad.videoUrl) : transformDropboxUrl(ad.imageUrl);


  return (
    <div className={className}>
        <Card className="bg-muted/50 overflow-hidden">
             <CardContent className="p-4 flex items-center gap-4">
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 bg-muted rounded-md">
                   {ad.type === 'video' && mediaUrl ? (
                        <video 
                            key={mediaUrl} // Add key to force re-render on URL change
                            src={mediaUrl}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full h-full object-cover rounded-md"
                        />
                   ) : ad.type === 'image' && mediaUrl ? (
                        <Image 
                            src={mediaUrl}
                            alt={ad.title}
                            fill
                            className="object-contain rounded-md"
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
