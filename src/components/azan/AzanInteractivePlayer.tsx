"use client";

import { useState, useRef, useEffect } from 'react';
import { useLanguage } from '@/components/language-provider';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { canAccessFeature } from '@/lib/user-usage';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Play, Pause, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';


interface AzanInteractivePlayerProps {
    c: any; // You might want to refine this type
}

export default function AzanInteractivePlayer({ c }: AzanInteractivePlayerProps) {
    const [playingAudio, setPlayingAudio] = useState(false);
    const [loadingAudio, setLoadingAudio] = useState(false);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [hasAccess, setHasAccess] = useState(false);
    const [user] = useAuthState(auth);
    const { toast } = useToast();


    const handlePlayAudio = async (text: string, language: string) => {
        if (!user) {
            toast({
                title: c.loginToListen,
                variant: "default",
            });
            return;
        }

        const hasAccess = await canAccessFeature(user.uid, 'text-to-speech');
        if (!hasAccess) {
            toast({
                title: c.upgradeNeeded,
                description: c.upgradeNeededDescription,
                variant: "default",
                action: <Button asChild><Link href="/subscribe">{c.upgrade}</Link></Button>
            });
            return;
        }


        if (playingAudio) {
            audioRef.current?.pause();
            setPlayingAudio(false);
            return;
        }

        setLoadingAudio(true);
        setPlayingAudio(false);
        setError(null); // Assuming you have an error state and setter in the original page

        try {
            const speechOutput = await textToSpeech({ text, language });
            setAudioUrl(speechOutput.audioUri);
        } catch (e: any) {
            console.error("Error generating speech:", e);
            setError(c.errorGeneratingAudio + (e.message || "")); // Assuming error state
            setAudioUrl(null);
        } finally {
            setLoadingAudio(false);
        }
    };

    useEffect(() => {
        if (audioUrl) {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.src = audioUrl;
                audioRef.current.onended = () => setPlayingAudio(false);
                audioRef.current.play().catch(e => {
                    console.error("Audio playback failed:", e);
                    setPlayingAudio(false);
                });
                setPlayingAudio(true);
            }
        } else {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.src = '';
            }
            setPlayingAudio(false);
        }
    }, [audioUrl]);

    useEffect(() => {
        const checkAccess = async () => {
            if (user) {
                const access = await canAccessFeature(user.uid, 'text-to-speech');
                setHasAccess(access);
            } else {
                setHasAccess(false);
            }
        };
        checkAccess();
    }, [user]);


    // Assuming Error state and setter needs to be passed down or managed differently
    const [error, setError] = useState<string | null>(null);


    return (
        <>
            {/* Assuming you want to display errors within this component */}
            {error && <div className="text-red-500">{error}</div>}

            <Card className="p-4 flex items-center justify-between">
                <div>{/* Content related to the audio item, e.g., Azan text */}</div>
                <Button
                    onClick={() => handlePlayAudio(/* Pass appropriate text and language */ "example text", "en")}
                    disabled={loadingAudio}
                >
                    {loadingAudio ? <Loader2 className="animate-spin" /> : (playingAudio ? <Pause /> : <Play />)}
                </Button>
                <audio ref={audioRef} />
            </Card>
             {/* You will need to move all other interactive elements that rely on the state/logic moved here */}
             {/* For example, if there are other buttons or elements that use playingAudio, loadingAudio, etc. */}
        </>
    );
}