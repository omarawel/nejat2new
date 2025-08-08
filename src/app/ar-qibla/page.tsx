import { Metadata } from 'next';
"use client"

import { useEffect, useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, CameraOff, LocateFixed, Navigation } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
    title: 'AR Qibla Finder',
    description: 'Use our Augmented Reality Qibla finder to see the direction of the Kaaba in Mecca using your device\'s camera. Accurate and easy to use.',
}

const content = {
    de: {
        pageTitle: "AR Qibla-Finder",
        pageDescription: "Bewege dein Handy, um die Richtung nach Mekka zu finden.",
        backToFeatures: "Zurück zu den Funktionen",
        cameraAccessRequired: "Kamerazugriff erforderlich",
        allowCameraAccess: "Bitte erlaube den Kamerazugriff, um diese Funktion zu nutzen.",
        cameraError: "Kamerazugriff verweigert",
        cameraErrorDesc: "Bitte aktiviere die Kameraberechtigungen in deinen Browsereinstellungen, um diese App zu nutzen.",
        permissionError: "Sensorzugriff benötigt",
        permissionErrorDesc: "Bitte erlaube den Zugriff auf Kamera, Standort und Bewegungssensoren.",
        calculating: "Berechne Qibla-Richtung...",
        alignDevice: "Gerät ausrichten",
        qiblaFound: "Qibla gefunden!",
        requestingPermissions: "Berechtigungen anfordern...",
        start: "Start"
    },
    en: {
        pageTitle: "AR Qibla Finder",
        pageDescription: "Move your phone to find the direction to Mecca.",
        backToFeatures: "Back to Features",
        cameraAccessRequired: "Camera Access Required",
        allowCameraAccess: "Please allow camera access to use this feature.",
        cameraError: "Camera Access Denied",
        cameraErrorDesc: "Please enable camera permissions in your browser settings to use this app.",
        permissionError: "Sensor Access Needed",
        permissionErrorDesc: "Please allow access to camera, location, and motion sensors.",
        calculating: "Calculating Qibla direction...",
        alignDevice: "Align Device",
        qiblaFound: "Qibla Found!",
        requestingPermissions: "Requesting permissions...",
        start: "Start"
    }
}

const KAABA_LAT = 21.4225;
const KAABA_LNG = 39.8262;

function toRadians(degrees: number) {
    return degrees * Math.PI / 180;
}

function toDegrees(radians: number) {
    return radians * 180 / Math.PI;
}

interface CustomDeviceOrientationEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}


export default function ARQiblaPage() {
    const { language } = useLanguage();
    const c = content[language];
    const { toast } = useToast();
    const videoRef = useRef<HTMLVideoElement>(null);
    
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<string>(c.requestingPermissions);
    const [qiblaDirection, setQiblaDirection] = useState<number | null>(null);
    const [heading, setHeading] = useState<number | null>(null);
    const [permissionsGranted, setPermissionsGranted] = useState(false);


    const handleOrientation = (event: CustomDeviceOrientationEvent) => {
        let currentHeading = null;
        if (event.webkitCompassHeading) {
            // iOS
            currentHeading = event.webkitCompassHeading;
        } else if (event.alpha !== null) {
            // Android
            currentHeading = 360 - event.alpha;
        }
        
        if (currentHeading !== null) {
            setHeading(currentHeading);
        }
    };
    
    const requestPermissions = useCallback(async () => {
        setError(null);
        setStatus(c.requestingPermissions);

        try {
            // Request Camera
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                 throw new Error(c.cameraErrorDesc);
            }
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }

            // Request Device Orientation for compass
            if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
                const permission = await (DeviceOrientationEvent as any).requestPermission();
                if (permission !== 'granted') {
                    throw new Error(c.permissionErrorDesc);
                }
            }
            window.addEventListener('deviceorientation', handleOrientation);

            // Request Geolocation
            navigator.geolocation.getCurrentPosition(
                (position) => {
                     const userLatRad = toRadians(position.coords.latitude);
                     const kaabaLatRad = toRadians(KAABA_LAT);
                     const deltaLng = toRadians(KAABA_LNG - position.coords.longitude);
                    
                     const y = Math.sin(deltaLng) * Math.cos(kaabaLatRad);
                     const x = Math.cos(userLatRad) * Math.sin(kaabaLatRad) - Math.sin(userLatRad) * Math.cos(kaabaLatRad) * Math.cos(deltaLng);
                     const bearing = (toDegrees(Math.atan2(y, x)) + 360) % 360;
                     
                     setQiblaDirection(bearing);
                     setStatus(c.alignDevice);
                     setPermissionsGranted(true);
                },
                (geoError) => {
                    console.error("Geolocation error:", geoError);
                    throw new Error(c.permissionErrorDesc);
                },
                { enableHighAccuracy: true }
            );

        } catch (err) {
            console.error('Error getting permissions:', err);
            setError(err instanceof Error ? err.message : c.permissionErrorDesc);
            setStatus(c.permissionError);
            setPermissionsGranted(false);
        }

    }, [c]);

    useEffect(() => {
        // Clean up listeners and camera stream
        return () => {
            window.removeEventListener('deviceorientation', handleOrientation);
            if (videoRef.current && videoRef.current.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const rotationStyle = qiblaDirection !== null && heading !== null
        ? { transform: `rotate(${qiblaDirection - heading}deg)` }
        : {};

    const isAligned = qiblaDirection !== null && heading !== null && Math.abs(qiblaDirection - heading) < 5;

    return (
        <div className="relative flex-grow flex flex-col items-center justify-center bg-black text-white p-4 overflow-hidden">
            <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" autoPlay muted playsInline />
            <div className="absolute inset-0 bg-black/30"></div>
            
            <div className="relative z-10 w-full h-full flex flex-col">
                <div className="absolute top-4 left-4">
                     <Button asChild variant="ghost" className="text-white hover:bg-white/10 hover:text-white">
                        <Link href="/">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {c.backToFeatures}
                        </Link>
                    </Button>
                </div>
                
                <div className="flex-grow flex flex-col items-center justify-center text-center p-4">
                    {!permissionsGranted ? (
                        <div className="flex flex-col items-center gap-4">
                            <p className="text-lg">{c.allowCameraAccess}</p>
                            <Button onClick={requestPermissions}>{c.start}</Button>
                            {error && (
                                 <Alert variant="destructive" className="bg-red-900/50 border-red-500 text-white max-w-sm mt-4">
                                    <LocateFixed className="h-4 w-4" />
                                    <AlertTitle>{status}</AlertTitle>
                                    <AlertDescription>{error}</AlertDescription>
                                </Alert>
                            )}
                        </div>
                    ) : error ? (
                        <Alert variant="destructive" className="bg-red-900/50 border-red-500 text-white max-w-sm">
                            <LocateFixed className="h-4 w-4" />
                            <AlertTitle>{status}</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    ) : qiblaDirection === null ? (
                        <div className="flex flex-col items-center gap-2 text-lg">
                           <Loader2 className="h-10 w-10 animate-spin" />
                           <p>{status}</p>
                        </div>
                    ) : (
                         <div className="flex flex-col items-center transition-all duration-500" style={isAligned ? { transform: 'scale(1.1)', filter: 'drop-shadow(0 0 15px hsl(var(--primary)))' } : {}}>
                            <Navigation 
                                className={cn(
                                    "h-32 w-32 transition-all duration-200",
                                    isAligned ? 'text-primary' : 'text-white/80'
                                )} 
                                style={rotationStyle}
                            />
                            <p className="mt-4 text-2xl font-bold">{isAligned ? c.qiblaFound : c.pageDescription}</p>
                            {heading !== null && qiblaDirection !== null && (
                                <p className="text-sm text-white/70">
                                    Your Heading: {Math.round(heading)}° / Qibla: {Math.round(qiblaDirection)}°
                                </p>
                            )}
                         </div>
                    )}
                </div>
            </div>
        </div>
    );
}
