"use client"

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useLanguage } from '@/components/language-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Eye, EyeOff, Sparkles, ExternalLink, KeyRound } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

const content = {
    de: {
        title: "API-Schlüssel & Geheimnisse",
        description: "Verwalte deine externen API-Schlüssel hier. Diese Werte werden sicher auf dem Server gespeichert und sind niemals im Frontend-Code sichtbar.",
        googleAiApiKeyLabel: "Google AI (Gemini) API Schlüssel",
        googleAiApiKeyDescription: "Erforderlich für Autopilot, KI-Gelehrter und andere KI-Funktionen.",
        getApiKeyLink: "Hier kannst du kostenlos einen Schlüssel erstellen",
        sunnahComApiKeyLabel: "Sunnah.com API Schlüssel",
        sunnahComApiKeyDescription: "Schlüssel für die Sunnah.com API. Wird priorisiert, falls vorhanden.",
        hadithApiKeyLabel: "HadithAPI.com Schlüssel (Fallback)",
        hadithApiKeyDescription: "Wird verwendet, falls kein Sunnah.com Schlüssel vorhanden ist.",
        stripeSecretKeyLabel: "Stripe Geheimschlüssel",
        stripeSecretKeyDescription: "Dein 'Secret Key' von Stripe.",
        stripeWebhookSecretLabel: "Stripe Webhook Secret",
        stripeWebhookSecretDescription: "Dein 'Signing Secret' für den Webhook-Endpunkt.",
        vapidPublicKeyLabel: "VAPID Public Key",
        vapidPublicKeyDescription: "Dein öffentlicher VAPID-Schlüssel für Push-Benachrichtigungen.",
        vapidPrivateKeyLabel: "VAPID Private Key",
        vapidPrivateKeyDescription: "Dein privater VAPID-Schlüssel für Push-Benachrichtigungen.",
        generateVapidButton: "VAPID-Schlüssel automatisch generieren & speichern",
        generatingVapid: "Schlüssel werden generiert...",
        vapidGeneratedSuccess: "Neue VAPID-Schlüssel generiert und gespeichert! Hintergrund-Push ist nun bereit.",
        vapidGenerateError: "VAPID-Schlüssel konnten nicht generiert werden.",
        vapidHint: "Erforderlich, damit Push-Benachrichtigungen auch bei geschlossener App zugestellt werden können.",
        saveButton: "Schlüssel speichern",
        savingButton: "Wird gespeichert...",
        success: "Einstellungen erfolgreich gespeichert.",
        errorLoading: "Fehler beim Laden der Einstellungen.",
        errorSaving: "Fehler beim Speichern der Einstellungen.",
    },
    en: {
        title: "API Keys & Secrets",
        description: "Manage your external API keys here. These values are stored securely on the server and are never exposed in the frontend code.",
        googleAiApiKeyLabel: "Google AI (Gemini) API Key",
        googleAiApiKeyDescription: "Required for Autopilot, AI Scholar, and other AI features.",
        getApiKeyLink: "Get a free API key here",
        sunnahComApiKeyLabel: "Sunnah.com API Key",
        sunnahComApiKeyDescription: "Key for Sunnah.com API. This is prioritized if present.",
        hadithApiKeyLabel: "HadithAPI.com Key (Fallback)",
        hadithApiKeyDescription: "Used if the Sunnah.com key is not provided.",
        stripeSecretKeyLabel: "Stripe Secret Key",
        stripeSecretKeyDescription: "Your 'Secret Key' from Stripe.",
        stripeWebhookSecretLabel: "Stripe Webhook Secret",
        stripeWebhookSecretDescription: "Your 'Signing Secret' for the webhook endpoint.",
        vapidPublicKeyLabel: "VAPID Public Key",
        vapidPublicKeyDescription: "Your public VAPID key for push notifications.",
        vapidPrivateKeyLabel: "VAPID Private Key",
        vapidPrivateKeyDescription: "Your private VAPID key for push notifications.",
        generateVapidButton: "Generate & Save VAPID Keys Automatically",
        generatingVapid: "Generating keys...",
        vapidGeneratedSuccess: "New VAPID keys generated and saved! Background push notifications are now ready.",
        vapidGenerateError: "Could not generate VAPID keys.",
        vapidHint: "Required so push notifications can be delivered even when users have closed the app.",
        saveButton: "Save Keys",
        savingButton: "Saving...",
        success: "Settings saved successfully.",
        errorLoading: "Error loading settings.",
        errorSaving: "Error saving settings.",
    }
}

const formSchema = z.object({
    googleAiApiKey: z.string().optional(),
    hadithApiKey: z.string().optional(),
    sunnahComApiKey: z.string().optional(),
    stripeSecretKey: z.string().optional(),
    stripeWebhookSecret: z.string().optional(),
    vapidPublicKey: z.string().optional(),
    vapidPrivateKey: z.string().optional(),
});

export function ApiKeysForm() {
    const { language } = useLanguage();
    const c = content[language];
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [isGeneratingVapid, setIsGeneratingVapid] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            googleAiApiKey: "",
            hadithApiKey: "",
            sunnahComApiKey: "",
            stripeSecretKey: "",
            stripeWebhookSecret: "",
            vapidPublicKey: "",
            vapidPrivateKey: "",
        },
    });

    const toggleVisibility = (key: string) => {
        setVisibleKeys(prev => ({ ...prev, [key]: !prev[key] }));
    }
    
    useEffect(() => {
        const fetchKeys = async () => {
            setIsFetching(true);
            try {
                const docRef = doc(db, 'config', 'apiKeys');
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    form.reset({
                        googleAiApiKey: data.googleAiApiKey || "",
                        hadithApiKey: data.hadithApiKey || "",
                        sunnahComApiKey: data.sunnahComApiKey || "",
                        stripeSecretKey: data.stripeSecretKey || "",
                        stripeWebhookSecret: data.stripeWebhookSecret || "",
                        vapidPublicKey: data.vapidPublicKey || "",
                        vapidPrivateKey: data.vapidPrivateKey || "",
                    });
                }
            } catch (error) {
                 toast({ title: c.errorLoading, variant: 'destructive' });
                 console.error(error);
            } finally {
                setIsFetching(false);
            }
        };
        fetchKeys();
    }, [form, toast, c.errorLoading]);


    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsLoading(true);
        try {
            const docRef = doc(db, 'config', 'apiKeys');
            
            const dataToSave: { [key: string]: string } = {};
            for (const key in values) {
                if (Object.prototype.hasOwnProperty.call(values, key)) {
                    const val = values[key as keyof typeof values];
                    if (val !== undefined) {
                        dataToSave[key] = val.trim(); // Trim all keys on save
                    }
                }
            }
            
            await setDoc(docRef, dataToSave, { merge: true });
            if (typeof dataToSave.vapidPublicKey === 'string') {
                await setDoc(doc(db, 'config', 'siteSettings'), { vapidPublicKey: dataToSave.vapidPublicKey }, { merge: true });
            }
            toast({ title: c.success });
        } catch (error) {
             console.error("Error saving API keys:", error);
             toast({ title: c.errorSaving, variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleGenerateVapidKeys = async () => {
        setIsGeneratingVapid(true);
        try {
            const token = await auth.currentUser?.getIdToken();
            if (!token) {
                throw new Error("Not authenticated");
            }
            const res = await fetch('/api/push/generate-vapid', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const data = await res.json();
            if (!res.ok || !data?.publicKey || !data?.privateKey) {
                throw new Error(data?.error || 'Failed to generate keys');
            }
            form.setValue('vapidPublicKey', data.publicKey, { shouldDirty: true });
            form.setValue('vapidPrivateKey', data.privateKey, { shouldDirty: true });
            await setDoc(
                doc(db, 'config', 'apiKeys'),
                {
                    vapidPublicKey: data.publicKey,
                    vapidPrivateKey: data.privateKey,
                },
                { merge: true }
            );
            await setDoc(
                doc(db, 'config', 'siteSettings'),
                { vapidPublicKey: data.publicKey },
                { merge: true }
            );
            toast({ title: c.vapidGeneratedSuccess });
        } catch (error) {
            console.error("Error generating VAPID keys:", error);
            toast({ title: c.vapidGenerateError, variant: 'destructive' });
        } finally {
            setIsGeneratingVapid(false);
        }
    };

    if (isFetching) {
        return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>{c.title}</CardTitle>
                <CardDescription>{c.description}</CardDescription>
            </CardHeader>
            <CardContent>
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="googleAiApiKey"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="flex items-center gap-2">
                                        <Sparkles className="h-4 w-4 text-primary" />
                                        {c.googleAiApiKeyLabel}
                                    </FormLabel>
                                    <FormControl>
                                         <div className="relative">
                                            <Input type={visibleKeys.googleAiApiKey ? 'text' : 'password'} placeholder="AIza..." {...field} />
                                            <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2" onClick={() => toggleVisibility('googleAiApiKey')}>{visibleKeys.googleAiApiKey ? <EyeOff/> : <Eye/>}</Button>
                                        </div>
                                    </FormControl>
                                    <FormDescription className="flex flex-col gap-1">
                                        <span>{c.googleAiApiKeyDescription}</span>
                                        <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1 font-medium">
                                            <ExternalLink className="h-3 w-3" />
                                            {c.getApiKeyLink}
                                        </a>
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="sunnahComApiKey"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{c.sunnahComApiKeyLabel}</FormLabel>
                                    <FormControl>
                                         <div className="relative">
                                            <Input type={visibleKeys.sunnahComApiKey ? 'text' : 'password'} placeholder="******************" {...field} />
                                            <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2" onClick={() => toggleVisibility('sunnahComApiKey')}>{visibleKeys.sunnahComApiKey ? <EyeOff/> : <Eye/>}</Button>
                                        </div>
                                    </FormControl>
                                    <FormDescription>{c.sunnahComApiKeyDescription}</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="hadithApiKey"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{c.hadithApiKeyLabel}</FormLabel>
                                    <FormControl>
                                         <div className="relative">
                                            <Input type={visibleKeys.hadithApiKey ? 'text' : 'password'} placeholder="******************" {...field} />
                                            <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2" onClick={() => toggleVisibility('hadithApiKey')}>{visibleKeys.hadithApiKey ? <EyeOff/> : <Eye/>}</Button>
                                        </div>
                                    </FormControl>
                                    <FormDescription>{c.hadithApiKeyDescription}</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="stripeSecretKey"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{c.stripeSecretKeyLabel}</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Input type={visibleKeys.stripeSecretKey ? 'text' : 'password'} placeholder="sk_test_****************" {...field} />
                                            <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2" onClick={() => toggleVisibility('stripeSecretKey')}>{visibleKeys.stripeSecretKey ? <EyeOff/> : <Eye/>}</Button>
                                        </div>
                                    </FormControl>
                                     <FormDescription>{c.stripeSecretKeyDescription}</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="stripeWebhookSecret"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{c.stripeWebhookSecretLabel}</FormLabel>
                                    <FormControl>
                                         <div className="relative">
                                            <Input type={visibleKeys.stripeWebhookSecret ? 'text' : 'password'} placeholder="whsec_****************" {...field} />
                                            <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2" onClick={() => toggleVisibility('stripeWebhookSecret')}>{visibleKeys.stripeWebhookSecret ? <EyeOff/> : <Eye/>}</Button>
                                        </div>
                                    </FormControl>
                                     <FormDescription>{c.stripeWebhookSecretDescription}</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <div className="rounded-lg border border-border/70 bg-muted/30 p-4 space-y-3">
                             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                 <div className="space-y-0.5">
                                     <p className="text-sm font-medium">Web Push (VAPID)</p>
                                     <p className="text-xs text-muted-foreground">{c.vapidHint}</p>
                                 </div>
                                 <Button
                                     type="button"
                                     variant="outline"
                                     size="sm"
                                     onClick={handleGenerateVapidKeys}
                                     disabled={isGeneratingVapid}
                                     className="shrink-0"
                                 >
                                     {isGeneratingVapid ? (
                                         <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                     ) : (
                                         <KeyRound className="mr-2 h-4 w-4" />
                                     )}
                                     {isGeneratingVapid ? c.generatingVapid : c.generateVapidButton}
                                 </Button>
                             </div>
                         </div>
                         <FormField
                            control={form.control}
                            name="vapidPublicKey"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{c.vapidPublicKeyLabel}</FormLabel>
                                    <FormControl>
                                         <div className="relative">
                                            <Input type={visibleKeys.vapidPublicKey ? 'text' : 'password'} placeholder="BA..." {...field} />
                                            <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2" onClick={() => toggleVisibility('vapidPublicKey')}>{visibleKeys.vapidPublicKey ? <EyeOff/> : <Eye/>}</Button>
                                        </div>
                                    </FormControl>
                                     <FormDescription>{c.vapidPublicKeyDescription}</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="vapidPrivateKey"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{c.vapidPrivateKeyLabel}</FormLabel>
                                    <FormControl>
                                         <div className="relative">
                                            <Input type={visibleKeys.vapidPrivateKey ? 'text' : 'password'} placeholder="******************" {...field} />
                                            <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2" onClick={() => toggleVisibility('vapidPrivateKey')}>{visibleKeys.vapidPrivateKey ? <EyeOff/> : <Eye/>}</Button>
                                        </div>
                                    </FormControl>
                                     <FormDescription>{c.vapidPrivateKeyDescription}</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" disabled={isLoading} className="w-full">
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isLoading ? c.savingButton : c.saveButton}
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
