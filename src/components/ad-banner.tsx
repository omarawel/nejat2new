
"use client"

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getAdBySlot, type Ad } from '@/lib/ads';
import { isExcludedAdSensePath } from '@/lib/adsense-policy';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '@/lib/firebase';
import { getUserSubscription } from '@/lib/user-usage';
import { isAdmin } from '@/lib/admin';
import { cn, transformDropboxUrl } from '@/lib/utils';
import { doc, onSnapshot } from 'firebase/firestore';

interface AdBannerProps {
  slotId: string;
  className?: string;
}

export function AdBanner({ slotId, className }: AdBannerProps) {
  const pathname = usePathname();
  const excludedPath = isExcludedAdSensePath(pathname);
  const [user, loadingAuth] = useAuthState(auth);
  const [ad, setAd] = useState<Ad | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [globalAdsEnabled, setGlobalAdsEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    // Überprüfe globalen Werbe-Status aus der Firestore-Config
    const unsubSettings = onSnapshot(
      doc(db, 'config', 'siteSettings'),
      (snap) => {
        if (snap.exists()) {
          setGlobalAdsEnabled(snap.data().adsEnabled !== false);
        } else {
          setGlobalAdsEnabled(true);
        }
      },
      () => {
        setGlobalAdsEnabled(true);
      }
    );

    return () => unsubSettings();
  }, []);

  useEffect(() => {
    const checkAndFetchAd = async () => {
      if (globalAdsEnabled === null || loadingAuth) return;

      // Wenn Werbung global deaktiviert ist, zeige nichts an
      if (globalAdsEnabled === false) {
          setAd(null);
          setIsLoading(false);
          return;
      }

      // Prüfe, ob der Benutzer Pro ist (und damit werbefrei)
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
          console.warn("Unable to check user ad-free status:", error instanceof Error ? error.message : String(error));
        }
      }

      if (userIsAdFree) {
        setAd(null);
        setIsLoading(false);
        return;
      }

      try {
        const fetchedAd = await getAdBySlot(slotId);
        setAd(fetchedAd);
      } catch (error) {
        console.warn(`Unable to fetch ad for slot ${slotId}:`, error instanceof Error ? error.message : String(error));
      } finally {
        setIsLoading(false);
      }
    };
    
    checkAndFetchAd();
  }, [slotId, user, loadingAuth, globalAdsEnabled]);

  // WICHTIG: Wenn auf /quran (oder ausgeschlossener Seite), Werbung deaktiviert oder keine Anzeige vorhanden ist, gib NULL zurück.
  // Dadurch entstehen keine leeren Boxen oder Layout-Lücken.
  if (excludedPath || globalAdsEnabled === false || globalAdsEnabled === null || isLoading || !ad) return null;

  const mediaUrl = ad.type === 'video' ? ad.videoUrl : ad.imageUrl;
  const transformedUrl = transformDropboxUrl(mediaUrl || undefined);

  return (
    <div className={cn("my-8", className)}>
        <Card className="bg-muted/30 overflow-hidden border-dashed border-primary/20 shadow-none">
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
                    <Button asChild size="sm" variant="outline" className="h-8">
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
