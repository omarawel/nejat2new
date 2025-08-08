"use client";

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useLanguage } from '@/components/language-provider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, LocateFixed, AlertTriangle, Loader2, CheckCircle, Navigation, Camera } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

// Assuming KAABA_LAT and KAABA_LNG are defined elsewhere and imported or are constant within this component's scope
const KAABA_LAT = 21.4225; // Latitude of the Kaaba
const KAABA_LNG = 39.8262; // Longitude of the Kaaba

interface CompassInteractiveProps {
    c: any; // Content object for localization
}

export default function CompassInteractive({ c }: CompassInteractiveProps) {
    const [qiblaDirection, setQiblaDirection] = useState<number | null>(null);
    const [distance, setDistance] = useState<number | null>(null);
    const [heading, setHeading] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<'idle' | 'loading' | 'permission_denied' | 'success' | 'location_error' | 'orientation_error'>('idle');
    const { toast } = useToast();


    const calculateQibla = useCallback((lat1: number, lon1: number) => {
        const lat2 = KAABA_LAT;
        const lon2 = KAABA_LNG;

        const toRadians = (degrees: number) => degrees * (Math.PI / 180);
        const toDegrees = (radians: number) => radians * (180 / Math.PI);

        lat1 = toRadians(lat1);
        lon1 = toRadians(lon1);
        lat2 = toRadians(lat2);
        lon2 = toRadians(lon2);

        const dLon = lon2 - lon1;
        const y = Math.sin(dLon) * Math.cos(lat2);
        const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
        let brng = toDegrees(Math.atan2(y, x));

        // Normalize to 0-360 degrees
        brng = (brng + 360) % 360;

        // Calculate distance using Haversine formula
        const R = 6371; // Radius of Earth in kilometers
        const dLat = lat2 - lat1;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1) * Math.cos(lat2) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const cs = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const dist = R * cs;

        setQiblaDirection(brng);
        setDistance(dist);
        setStatus('success');

    }, []);

    const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
        let alpha = event.alpha; // In degrees, 0-360, represents the motion of the device around the Z axis.
        const beta = event.beta; // In degrees, -180 to 180, represents the motion of the device around the X axis.
        const gamma = event.gamma; // In degrees, -90 to 90, represents the motion of the device around the Y axis.

        if (alpha === null) {
            // Some devices provide webkitCompassHeading instead
            // @ts-ignore
            alpha = event.webkitCompassHeading;
        }

        if (alpha !== null) {
            // For phones held upright, the heading is alpha.
            // On iOS, alpha is 0 when the device is pointing north.
            // On Android, alpha is 0 when the device is pointing north and increases counter-clockwise.
            // We need to adjust for different OS and potential device tilt.

            // Basic adjustment for iOS (already works with webkitCompassHeading)
            // If using standard alpha on Android, you might need further calibration.
            // For simplicity, we'll assume a standard setup or rely on device handling.

             // Adjust for screen orientation (might be necessary for accuracy)
            const screenOrientation = (window.screen as any).orientation?.angle || window.orientation || 0;
            let adjustedAlpha = alpha;

             // Basic adjustment based on screen orientation
             if (typeof adjustedAlpha === 'number') {
                 if (screenOrientation === 90) { // Landscape, screen to the right
                     adjustedAlpha -= 90;
                 } else if (screenOrientation === -90 || screenOrientation === 270) { // Landscape, screen to the left
                     adjustedAlpha += 90;
                 } else if (screenOrientation === 180) { // Upside down
                     adjustedAlpha -= 180;
                 }
             }

            setHeading((adjustedAlpha as number + 360) % 360);
            setStatus('success'); // Assume success if orientation data is received
        } else {
             setError(c.orientationError);
             setStatus('orientation_error');
             toast({ title: c.errorTitle, description: c.orientationError, variant: 'destructive' });
        }
    }, [c, toast]);

    const requestPermissions = useCallback(async () => {
        setError(null);
        setStatus('loading');
        if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
            try {
                const permissionState = await (DeviceOrientationEvent as any).requestPermission();
                if (permissionState === 'granted') {
                    window.addEventListener('deviceorientation', handleOrientation);
                    navigator.geolocation.getCurrentPosition((position) => {
                        calculateQibla(position.coords.latitude, position.coords.longitude);
                    }, (geoError) => {
                         console.error("Geolocation Error:", geoError);
                         setError(c.locationDenied);
                         setStatus('location_error');
                         toast({ title: c.errorTitle, description: c.locationDenied, variant: 'destructive' });
                    });
                } else {
                    setError(c.permissionDenied);
                    setStatus('permission_denied');
                     toast({ title: c.errorTitle, description: c.permissionDenied, variant: 'destructive' });
                }
            } catch (err) {
                console.error("Permission Request Error:", err);
                setError(c.permissionDenied);
                setStatus('permission_denied');
                 toast({ title: c.errorTitle, description: c.permissionDenied, variant: 'destructive' });
            }
        } else {
            // Handle non-iOS 13+ devices
            window.addEventListener('deviceorientation', handleOrientation);
             navigator.geolocation.getCurrentPosition((position) => {
                calculateQibla(position.coords.latitude, position.coords.longitude);
            }, (geoError) => {
                 console.error("Geolocation Error:", geoError);
                 setError(c.locationDenied);
                 setStatus('location_error');
                  toast({ title: c.errorTitle, description: c.locationDenied, variant: 'destructive' });
            });
        }
    }, [calculateQibla, handleOrientation, c, toast]);


    useEffect(() => {
        // Cleanup listeners on component unmount
        return () => {
            window.removeEventListener('deviceorientation', handleOrientation);
        };
    }, [handleOrientation]);

    const deviation = useMemo(() => {
        if (heading !== null && qiblaDirection !== null) {
            let diff = qiblaDirection - heading;
            // Normalize the difference to be between -180 and 180
            if (diff > 180) {
                diff -= 360;
            } else if (diff < -180) {
                diff += 360;
            }
             // Round to 2 decimal places
            return parseFloat(diff.toFixed(2));
        }
        return null;
    }, [heading, qiblaDirection]);

    return (
        <>
            {error && (
                <Alert variant="destructive" className="mb-6 max-w-md mx-auto">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>{c.errorTitle}</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {status === 'idle' && (
                <div className="text-center">
                    <p className="text-muted-foreground mb-4">{c.grantPermissions}</p>
                    <Button onClick={requestPermissions}>
                        <LocateFixed className="mr-2 h-4 w-4" /> {c.enableCompass}
                    </Button>
                </div>
            )}

            {status === 'loading' && (
                <div className="flex flex-col items-center justify-center space-y-4">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-muted-foreground">{c.loading}</p>
                </div>
            )}

            {status === 'permission_denied' && (
                 <div className="text-center">
                    <p className="text-muted-foreground mb-4">{c.permissionDeniedMessage}</p>
                    {/* Optionally add a link to settings if possible on some platforms */}
                 </div>
            )}

             {status === 'location_error' && (
                 <div className="text-center">
                    <p className="text-muted-foreground mb-4">{c.locationError}</p>
                 </div>
            )}


            {status === 'success' && qiblaDirection !== null && heading !== null && deviation !== null && (
                <Card className="max-w-sm mx-auto text-center relative overflow-hidden">
                    <CardHeader>
                         <CardTitle className="text-xl">{c.qiblaDirection}</CardTitle>
                         <CardDescription>{c.qiblaSubtitle}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center">
                         {/* Compass visualization */}
                        <div className="w-48 h-48 border-2 border-primary rounded-full flex items-center justify-center mb-6"
                            style={{
                                transform: `rotate(${-heading}deg)` // Rotate the outer compass based on device heading
                            }}
                        >
                            {/* North indicator */}
                            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-b-[16px] border-b-red-500 z-10"></div>
                            {/* Qibla indicator */}
                             <div className="absolute inset-0 flex items-center justify-center"
                                 style={{
                                     transform: `rotate(${qiblaDirection - heading}deg)` // Rotate the Qibla indicator relative to the compass (device heading)
                                 }}
                             >
                                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-b-[16px] border-b-green-500 z-20"></div>
                             </div>
                             {/* Device Heading indicator */}
                             <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-[16px] border-t-blue-500 z-10"></div>

                            {/* Center dot */}
                            <div className="w-3 h-3 bg-primary rounded-full z-30"></div>
                        </div>


                        <p className="text-lg font-semibold">{c.yourHeading}: {heading.toFixed(1)}°</p>
                        <p className="text-lg font-semibold">{c.qiblaDirectionText}: {qiblaDirection.toFixed(1)}°</p>
                        {distance !== null && (
                            <p className="text-muted-foreground text-sm mt-1">{c.distanceToKaaba}: {distance.toFixed(2)} km</p>
                        )}

                        <div className={cn(
                            "mt-4 text-lg font-bold",
                            Math.abs(deviation) < 5 ? "text-green-600" : "text-orange-600"
                        )}>
                            {Math.abs(deviation) < 5 ? (
                                <div className="flex items-center justify-center">
                                    <CheckCircle className="mr-2 h-5 w-5" /> {c.facingQibla}
                                </div>
                            ) : (
                                <div className="flex items-center justify-center">
                                    <Navigation className="mr-2 h-5 w-5" /> {c.deviation}: {deviation}°
                                </div>
                            )}
                        </div>
                         <p className="text-sm text-muted-foreground italic mt-4">{c.calibrationTip}</p>
                         <p className="text-sm text-muted-foreground italic">{c.holdingPhoneTip}</p>
                    </CardContent>
                </Card>
            )}

             {/* Placeholder for camera calibration - future feature */}
             {/*
              <div className="text-center mt-8">
                 <Button disabled>
                     <Camera className="mr-2 h-4 w-4" /> {c.calibrateCamera} {c.comingSoon}
                 </Button>
             </div>
            */}
        </>
    );
}