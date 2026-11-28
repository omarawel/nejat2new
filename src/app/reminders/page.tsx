
"use client"

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sun, Moon, BookOpen, Heart, Calendar, BookText, ClipboardList, ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, functions, db } from '@/lib/firebase';
import { httpsCallable } from 'firebase/functions';
import { doc, getDoc, onSnapshot, collection } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

const content = {
    de: {
        title: "Islamische Erinnerungen",
        description: "Abonniere gezielte Erinnerungen, um deinen Glauben im Alltag zu stärken.",
        backToFeatures: "Zurück zu den Funktionen",
        toastEnabled: "Erinnerung aktiviert!",
        toastDisabled: "Erinnerung deaktiviert.",
        toastError: "Fehler beim Einrichten der Erinnerung.",
        notificationPermissionNeeded: "Benachrichtigungsberechtigung erforderlich",
        pleaseAllowNotifications: "Bitte erlaube Benachrichtigungen, um diese Funktion zu nutzen.",
        setTime: "Uhrzeit festlegen",
        reminders: [
            { key: "verse_of_day", title: "Vers des Tages", description: "Erhalte jeden Tag einen inspirierenden Vers aus dem Heiligen Koran.", icon: BookOpen },
            { key: "hadith_of_day", title: "Hadith des Tages", description: "Eine tägliche Lehre aus dem Leben und den Aussprüchen des Propheten Muhammad (ﷺ).", icon: BookOpen },
            { key: "morning_dhikr", title: "Morgen-Dhikr", description: "Eine Erinnerung, deinen Tag mit dem Gedenken an Allah zu beginnen.", icon: Sun },
            { key: "evening_dhikr", title: "Abend-Dhikr", description: "Eine Erinnerung, deinen Tag mit dem Gedenken an Allah zu beenden.", icon: Moon },
            { key: "fasting_mondays_thursdays", title: "Fasten am Montag & Donnerstag", description: "Werde an die Sunna des freiwilligen Fastens an diesen beiden Tagen erinnert.", icon: Calendar },
            { key: "surah_kahf_friday", title: "Sura Al-Kahf am Freitag", description: "Eine wöchentliche Erinnerung, die Sura Al-Kahf am Freitag zu rezitieren.", icon: Heart },
            { key: "daily_learning", title: "Tägliche Lern-Session", description: "Eine Erinnerung, sich Zeit für das Studium des Islam zu nehmen.", icon: BookText },
            { key: "jummah_prep", title: "Jumu'ah-Vorbereitung", description: "Erinnerung an Ghusl, Parfüm und den frühen Gang zur Moschee am Freitag.", icon: ClipboardList }
        ]
    },
    en: {
        title: "Islamic Reminders",
        description: "Subscribe to specific reminders to strengthen your faith in daily life.",
        backToFeatures: "Back to Features",
        toastEnabled: "Reminder enabled!",
        toastDisabled: "Reminder disabled.",
        toastError: "Error setting up reminder.",
        notificationPermissionNeeded: "Notification Permission Needed",
        pleaseAllowNotifications: "Please allow notifications to use this feature.",
        setTime: "Set time",
        reminders: [
            { key: "verse_of_day", title: "Verse of the Day", description: "Receive an inspiring verse from the Holy Quran every day.", icon: BookOpen },
            { key: "hadith_of_day", title: "Hadith of the Day", description: "A daily teaching from the life and sayings of the Prophet Muhammad (ﷺ).", icon: BookOpen },
            { key: "morning_dhikr", title: "Morning Dhikr", description: "A reminder to start your day with the remembrance of Allah.", icon: Sun },
            { key: "evening_dhikr", title: "Evening Dhikr", description: "A reminder to end your day with the remembrance of Allah.", icon: Moon },
            { key: "fasting_mondays_thursdays", title: "Fasting on Mondays & Thursdays", description: "Be reminded of the Sunnah of voluntary fasting on these two days.", icon: Calendar },
            { key: "surah_kahf_friday", title: "Surah Al-Kahf on Friday", description: "A weekly reminder to recite Surah Al-Kahf on Friday.", icon: Heart },
            { key: "daily_learning", title: "Daily Study Session", description: "A reminder to set aside time for Islamic studies.", icon: BookText },
            { key: "jummah_prep", title: "Jumu'ah Preparation", description: "Reminder for Ghusl, perfume, and going early to the mosque on Friday.", icon: ClipboardList }
        ]
    }
};

type SubscriptionState = {
    [key: string]: boolean;
};

const urlBase64ToUint8Array = (base64String: string) => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
};

const getVapidKey = async (): Promise<string | null> => {
     if (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) {
        return process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
     }
     try {
        const docRef = doc(db, 'config', 'siteSettings');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return docSnap.data().vapidPublicKey || null;
        }
        return null;
    } catch {
        return null;
    }
}


export default function RemindersPage() {
    const { language } = useLanguage();
    const c = content[language] || content.de;
    const { toast } = useToast();
    const router = useRouter();
    const [user] = useAuthState(auth);
    const [subscriptions, setSubscriptions] = useState<SubscriptionState>({});
    const [vapidKey, setVapidKey] = useState<string | null>(null);

    useEffect(() => {
        getVapidKey().then(setVapidKey);

        if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js').catch(() => {});
        }

        if (user) {
            const subsRef = collection(db, 'users', user.uid, 'subscriptionsByTopic');
            const unsubscribe = onSnapshot(
                subsRef,
                (snapshot) => {
                    const activeSubs: SubscriptionState = {};
                    snapshot.forEach(doc => {
                        activeSubs[doc.id] = true;
                    });
                    setSubscriptions(activeSubs);
                },
                (error) => {
                    if (auth.currentUser?.uid === user.uid) {
                        console.error('Error listening to reminder subscriptions:', error);
                    }
                }
            );
            return () => unsubscribe();
        } else {
            setSubscriptions({});
        }

    }, [user]);

    const handleSubscriptionChange = async (topicKey: string, checked: boolean) => {
        if (!user || !vapidKey) {
            toast({ title: "Fehler", description: "VAPID-Schlüssel nicht geladen oder Benutzer nicht angemeldet.", variant: "destructive"});
            return;
        }

        if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator)) {
            toast({ title: c.toastError, variant: 'destructive' });
            return;
        }

        if (Notification.permission === 'denied') {
            toast({ title: c.notificationPermissionNeeded, description: c.pleaseAllowNotifications, variant: 'destructive' });
            return;
        }

        if (Notification.permission === 'default') {
            const permission = await Notification.requestPermission();
            if (permission !== 'granted') {
                toast({ title: c.notificationPermissionNeeded, description: c.pleaseAllowNotifications, variant: 'destructive' });
                return;
            }
        }

        const swRegistration = await navigator.serviceWorker.ready;

        if (checked) { // Subscribe
            try {
                const subscription = await swRegistration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: urlBase64ToUint8Array(vapidKey),
                });
                
                const saveSub = httpsCallable(functions, 'saveSubscription');
                await saveSub({ subscription: subscription.toJSON(), topic: topicKey });

                setSubscriptions(prev => ({ ...prev, [topicKey]: true }));
                toast({ title: c.toastEnabled, description: c.reminders.find(r => r.key === topicKey)?.title });
            } catch (error) {
                console.error('Failed to subscribe the user: ', error);
                toast({ title: c.toastError, variant: 'destructive' });
            }
        } else { // Unsubscribe
             try {
                const subscription = await swRegistration.pushManager.getSubscription();
                if (subscription) {
                    await subscription.unsubscribe();
                }

                const unsubscribeFn = httpsCallable(functions, 'unsubscribe');
                await unsubscribeFn({ topic: topicKey });
                 setSubscriptions(prev => ({ ...prev, [topicKey]: false }));
                 toast({ title: c.toastDisabled, description: c.reminders.find(r => r.key === topicKey)?.title });
            } catch (error) {
                console.error('Failed to unsubscribe the user: ', error);
                toast({ title: c.toastError, variant: 'destructive' });
            }
        }
    };
    
    return (
        <div className="container mx-auto px-4 py-8">
            <Button onClick={() => router.back()} variant="ghost" className="mb-8">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {c.backToFeatures}
            </Button>
            <header className="text-center mb-12">
                <h1 className="text-4xl font-bold tracking-tight text-primary">
                    {c.title}
                </h1>
                <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">{c.description}</p>
            </header>
            
            <div className="max-w-2xl mx-auto grid grid-cols-1 gap-6">
                {c.reminders.map((reminder) => {
                    const Icon = reminder.icon;
                    const isEnabled = !!subscriptions[reminder.key];
                    return (
                        <Card key={reminder.key}>
                            <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                <div className="flex items-start gap-4 flex-grow">
                                     <Icon className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                                    <div>
                                        <Label htmlFor={reminder.key} className="text-lg font-semibold cursor-pointer">
                                            {reminder.title}
                                        </Label>
                                        <p className="text-sm text-muted-foreground">{reminder.description}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 self-end sm:self-center">
                                    <Input 
                                        type="time"
                                        className="w-32"
                                        aria-label={c.setTime}
                                        disabled={!isEnabled}
                                    />
                                    <Switch
                                        id={reminder.key}
                                        checked={isEnabled}
                                        onCheckedChange={(checked) => handleSubscriptionChange(reminder.key, checked)}
                                        aria-label={`Toggle ${reminder.title} reminders`}
                                        disabled={!user || !vapidKey}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
        </div>
    );
}
