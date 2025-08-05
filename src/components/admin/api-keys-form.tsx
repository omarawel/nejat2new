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
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const content = {
    de: {
        title: "API-Schlüssel & Geheimnisse",
        description: "Verwalte deine externen API-Schlüssel hier. Diese Werte werden sicher auf dem Server gespeichert und sind niemals im Frontend-Code sichtbar.",
        hadithApiKeyLabel: "Hadith API Schlüssel",
        hadithApiKeyDescription: "Schlüssel für die HadithAPI.com",
        stripeSecretKeyLabel: "Stripe Geheimschlüssel",
        stripeSecretKeyDescription: "Dein 'Secret Key' von Stripe.",
        stripeWebhookSecretLabel: "Stripe Webhook Secret",
        stripeWebhookSecretDescription: "Dein 'Signing Secret' für den Webhook-Endpunkt.",
        saveButton: "Schlüssel speichern",
        savingButton: "Wird gespeichert...",
        success: "Einstellungen erfolgreich gespeichert.",
        errorLoading: "Fehler beim Laden der Einstellungen.",
        errorSaving: "Fehler beim Speichern der Einstellungen.",
    },
    en: {
        title: "API Keys & Secrets",
        description: "Manage your external API keys here. These values are stored securely on the server and are never exposed in the frontend code.",
        hadithApiKeyLabel: "Hadith API Key",
        hadithApiKeyDescription: "Key for HadithAPI.com",
        stripeSecretKeyLabel: "Stripe Secret Key",
        stripeSecretKeyDescription: "Your 'Secret Key' from Stripe.",
        stripeWebhookSecretLabel: "Stripe Webhook Secret",
        stripeWebhookSecretDescription: "Your 'Signing Secret' for the webhook endpoint.",
        saveButton: "Save Keys",
        savingButton: "Saving...",
        success: "Settings saved successfully.",
        errorLoading: "Error loading settings.",
        errorSaving: "Error saving settings.",
    }
}

const formSchema = z.object({
    hadithApiKey: z.string().optional(),
    stripeSecretKey: z.string().optional(),
    stripeWebhookSecret: z.string().optional(),
});

export function ApiKeysForm() {
    const { language } = useLanguage();
    const c = content[language];
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            hadithApiKey: "",
            stripeSecretKey: "",
            stripeWebhookSecret: "",
        },
    });
    
    useEffect(() => {
        const fetchKeys = async () => {
            setIsFetching(true);
            try {
                const docRef = doc(db, 'config', 'apiKeys');
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    form.reset({
                        hadithApiKey: data.hadithApiKey || "",
                        stripeSecretKey: data.stripeSecretKey || "",
                        stripeWebhookSecret: data.stripeWebhookSecret || "",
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
            await setDoc(docRef, values, { merge: true });
            toast({ title: c.success });
        } catch (error) {
             toast({ title: c.errorSaving, variant: 'destructive' });
             console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isFetching) {
        return <div className="flex justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>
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
                            name="hadithApiKey"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{c.hadithApiKeyLabel}</FormLabel>
                                    <FormControl>
                                        <Input type="password" placeholder="******************" {...field} />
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
                                        <Input type="password" placeholder="sk_test_****************" {...field} />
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
                                        <Input type="password" placeholder="whsec_****************" {...field} />
                                    </FormControl>
                                     <FormDescription>{c.stripeWebhookSecretDescription}</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isLoading ? c.savingButton : c.saveButton}
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}
