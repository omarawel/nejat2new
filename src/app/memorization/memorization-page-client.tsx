
"use client"

import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Play, Pause, Loader2, Eye, EyeOff, Star } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { textToSpeech } from "@/ai/flows/text-to-speech";
import { cn } from '@/lib/utils';
import { auth } from '@/lib/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { addFavorite } from '@/lib/favorites';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FeatureGate } from '@/components/feature-gate';
import { useUserAccess } from '@/hooks/use-user-access';

const content = {
    de: {
        title: "Lern-Werkzeug",
        description: "Gib einen beliebigen Text ein, um ihn mit Sprachausgabe und Versteckfunktion auswendig zu lernen. Gespeicherte Texte findest du in deinen Favoriten.",
        backToFeatures: "Zurück zu den Funktionen",
        inputTitle: "Text zum Auswendiglernen",
        inputDescription: "Füge hier den Text ein, den du lernen möchtest. Das kann ein Vers, ein Dua oder etwas anderes sein.",
        inputPlaceholder: "Beginne hier mit der Eingabe...",
        startButton: "Lernen starten",
        learningZoneTitle: "Lern-Zone",
        learningZoneReady: "Nutze die Steuerung zum Auswendiglernen.",
        learningZoneEmptyDesc: "Dein Text erscheint hier.",
        emptyState: "Noch kein Text zum Lernen geladen.",
        play: "Abspielen",
        pause: "Pause",
        hideText: "Verstecken",
        showText: "Anzeigen",
        saveToFavorites: "Als Favorit speichern",
        loginToSave: "Anmelden, um Favoriten zu speichern",
        favoriteSaved: "Favorit gespeichert",
        viewFavorites: "Favoriten ansehen",
        errorTitle: "Fehler",
        errorSaving: "Fehler beim Speichern des Favoriten.",
        errorAudio: "Die Sprachausgabe konnte nicht erstellt werden. Bitte versuche es erneut.",
    },
    en: {
        title: "Memorization Tool",
        description: "Enter any text to memorize it with audio playback and a hide/show feature. Saved texts can be found in your favorites.",
        backToFeatures: "Back to Features",
        inputTitle: "Text to Memorize",
        inputDescription: "Paste the text you want to learn here. It can be a verse, a dua, or anything else.",
        inputPlaceholder: "Start typing here...",
        startButton: "Start Learning",
        learningZoneTitle: "Learning Zone",
        learningZoneReady: "Use the controls to practice and memorize.",
        learningZoneEmptyDesc: "Your text will appear here.",
        emptyState: "No text to learn yet.",
        play: "Play",
        pause: "Pause",
        hideText: "Hide",
        showText: "Show",
        saveToFavorites: "Save to Favorites",
        loginToSave: "Login to save favorites",
        favoriteSaved: "Favorite saved",
        viewFavorites: "View Favorites",
        errorTitle: "Error",
        errorSaving: "Error saving favorite.",
        errorAudio: "Could not generate audio playback. Please try again.",
    }
}

function MemorizationToolComponent() {
  const { language } = useLanguage();
  const c = content[language as keyof typeof content] || content.de;
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const initialRender = useRef(true);

  const [user] = useAuthState(auth);

  const [inputText, setInputText] = useState('');
  const [learningText, setLearningText] = useState('');
  const [isHidden, setIsHidden] = useState(false);
  
  const [playingAudio, setPlayingAudio] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastAutoPlayedUrlRef = useRef<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (initialRender.current) {
        const textFromParams = searchParams.get('text') || '';
        setInputText(textFromParams);
        setLearningText(textFromParams);
        initialRender.current = false;
    }
  }, [searchParams]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (learningText.trim().length > 0) {
        document.documentElement.dataset.quranTextVisible = "true";
    } else {
        delete document.documentElement.dataset.quranTextVisible;
    }
    return () => {
        delete document.documentElement.dataset.quranTextVisible;
    };
  }, [learningText]);

  const handleStartLearning = () => {
    audioRef.current?.pause();
    setLearningText(inputText.trim());
    setIsHidden(false);
    setPlayingAudio(false);
    setLoadingAudio(false);
    setAudioUrl(null);
    lastAutoPlayedUrlRef.current = null;
  };

  const handlePlayAudio = async () => {
    if (playingAudio) {
        audioRef.current?.pause();
        setPlayingAudio(false);
        return;
    }

    if (audioUrl && audioRef.current) {
        try {
            await audioRef.current.play();
            setPlayingAudio(true);
        } catch {
            setPlayingAudio(false);
        }
        return;
    }
    
    setLoadingAudio(true);
    try {
      const result = await textToSpeech(learningText);
      if (!result?.audio) {
        throw new Error('Missing audio payload');
      }
      setAudioUrl(result.audio);
    } catch (err) {
      console.error("Failed to get audio", err);
      toast({
        variant: "destructive",
        title: c.errorTitle,
        description: c.errorAudio,
      });
    } finally {
      setLoadingAudio(false);
    }
  };

  const handleSaveFavorite = async () => {
      if (!user || !learningText) return;
      setIsSaving(true);
      try {
          await addFavorite(user.uid, learningText);
          toast({
              title: c.favoriteSaved,
              description: (
                  <Button variant="link" asChild className="p-0">
                      <Link href="/favorites">{c.viewFavorites}</Link>
                  </Button>
              )
          })
      } catch (error) {
          toast({
              variant: "destructive",
              title: c.errorTitle,
              description: c.errorSaving
          })
          console.error("Error saving favorite:", error);
      } finally {
          setIsSaving(false);
      }
  }

  useEffect(() => {
    if (audioUrl && audioRef.current && lastAutoPlayedUrlRef.current !== audioUrl) {
        lastAutoPlayedUrlRef.current = audioUrl;
        audioRef.current.play()
          .then(() => setPlayingAudio(true))
          .catch(() => setPlayingAudio(false));
    }
  }, [audioUrl]);

  return (
    <>
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={() => setPlayingAudio(false)}
          onPause={() => setPlayingAudio(false)}
          onPlay={() => setPlayingAudio(true)}
        />
      )}
      <header className="text-center mb-4 sm:mb-6">
        <h1 className="text-4xl font-bold tracking-tight text-primary">
            {c.title}
        </h1>
        <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">{c.description}</p>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>{c.inputTitle}</CardTitle>
            <CardDescription>{c.inputDescription}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea 
              dir="auto"
              placeholder={c.inputPlaceholder}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              rows={10}
              className="resize-none"
            />
            <Button onClick={handleStartLearning} disabled={!inputText.trim()} className="w-full">
              {c.startButton}
            </Button>
          </CardContent>
        </Card>

        <Card className={cn(!learningText && "bg-muted/50")}>
            <CardHeader>
                <CardTitle>{c.learningZoneTitle}</CardTitle>
                <CardDescription>
                    {learningText ? c.learningZoneReady : c.learningZoneEmptyDesc}
                </CardDescription>
            </CardHeader>
            <CardContent>
                {learningText ? (
                    <div className="space-y-4">
                        <div className={cn(
                            "p-4 border rounded-md min-h-[220px] transition-all",
                             isHidden ? "bg-card text-card select-none" : "bg-background"
                        )}>
                           <p dir="auto" className={cn("whitespace-pre-wrap transition-opacity", isHidden ? "opacity-0" : "opacity-100")}>{learningText}</p>
                        </div>
                        <div className="flex justify-center gap-4 flex-wrap">
                            <Button variant="outline" size="lg" onClick={handlePlayAudio} disabled={loadingAudio}>
                                {loadingAudio ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : (playingAudio ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />)}
                                {playingAudio ? c.pause : c.play}
                            </Button>
                            <Button variant="outline" size="lg" onClick={() => setIsHidden(!isHidden)}>
                                {isHidden ? <Eye className="mr-2 h-5 w-5" /> : <EyeOff className="mr-2 h-5 w-5" />}
                                {isHidden ? c.showText : c.hideText}
                            </Button>
                        </div>
                        {user ? (
                            <Button variant="outline" className="w-full" onClick={handleSaveFavorite} disabled={isSaving}>
                               {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Star className="mr-2 h-4 w-4" />}
                               {c.saveToFavorites}
                            </Button>
                        ): (
                             <Button variant="outline" className="w-full" asChild>
                               <Link href="/login">
                                 <Star className="mr-2 h-4 w-4" />
                                 {c.loginToSave}
                               </Link>
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-[280px] text-muted-foreground">
                        <p>{c.emptyState}</p>
                    </div>
                )}
            </CardContent>
        </Card>
      </div>
    </>
  );
}

export default function MemorizationPageClient() {
    const { loading, hasAccess, user } = useUserAccess('memorization');
    const { language } = useLanguage();
    const c = content[language as keyof typeof content];

    return (
        <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10">
             <React.Suspense fallback={<div className="flex-grow flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
                <FeatureGate loading={loading} hasAccess={hasAccess} isLoggedIn={!!user}>
                    <MemorizationToolComponent />
                </FeatureGate>
             </React.Suspense>
        </div>
    )
}
