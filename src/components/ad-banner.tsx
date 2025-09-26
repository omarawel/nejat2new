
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
import { usePathname } from 'next/navigation';

interface AdBannerProps {
  slotId: string;
  className?: string;
}

const transformDropboxUrl = (url?: string): string => {
    if (!url) return "https://placehold.co/100x50.png";
    try {
        const urlObject = new URL(url);
        if (urlObject.hostname.includes('www.dropbox.com')) {
            urlObject.searchParams.set('raw', '1');
            return urlObject.toString().replace('www.dropbox.com', 'dl.dropboxusercontent.com');
        }
        return url;
    } catch (e) {
        console.error("Invalid URL for transformation:", url);
        return url;
    }
};


export function AdBanner({ slotId, className }: AdBannerProps) {
  const [user, loadingAuth] = useAuthState(auth);
  const [ad, setAd] = useState<Ad | null>(null);
  const [shouldShowAd, setShouldShowAd] = useState<boolean | null>(null); // null: undecided, true: show, false: hide
  const [isLoadingAd, setIsLoadingAd] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    const checkAndFetchAd = async () => {
      // 1. Wait for auth state to be resolved
      if (loadingAuth) {
        return;
      }

      // 2. Determine if the user should be ad-free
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

      // 3. Set the final decision on whether to show ads
      if (userIsAdFree) {
        setShouldShowAd(false);
        setIsLoadingAd(false);
        return;
      }

      setShouldShowAd(true);

      // 4. If ads should be shown, fetch one
      try {
        const fetchedAd = await getAdBySlot(slotId);
        setAd(fetchedAd);
      } catch (error) {
        console.error(`Error fetching ad for slot ${slotId}:`, error);
        setAd(null);
      } finally {
        setIsLoadingAd(false);
      }
    };
    
    checkAndFetchAd();

  }, [slotId, user, loadingAuth, pathname]);

  // Initial loading state while we determine user status
  if (shouldShowAd === null || (shouldShowAd && isLoadingAd)) {
     return <Skeleton className="w-full h-28" />;
  }

  // Don't render anything if ads should be hidden or no ad was found
  if (!shouldShowAd || !ad) {
    return null;
  }

  const mediaUrl = ad.type === 'video' ? ad.videoUrl : ad.imageUrl;
  const transformedUrl = transformDropboxUrl(mediaUrl || undefined);


  return (
    <div className={className}>
        <Card className="bg-muted/50 overflow-hidden">
             <CardContent className="p-4 flex items-center gap-4">
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 bg-muted rounded-md">
                   {ad.type === 'video' && transformedUrl ? (
                        <video 
                            key={transformedUrl}
                            src={transformedUrl}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full h-full object-cover rounded-md"
                        />
                   ) : ad.type === 'image' && transformedUrl ? (
                        <Image 
                            src={transformedUrl}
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
