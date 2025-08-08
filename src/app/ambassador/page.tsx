
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Handshake, Gift, Megaphone, CheckCircle, Mail, Loader2, PartyPopper } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { TikTokIcon, InstagramIcon, YouTubeIcon, FacebookIcon, XIcon, LinkedInIcon } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '@/lib/firebase';
import { collection, addDoc, query, where, getDocs, doc, onSnapshot } from "firebase/firestore";

const content = {
    de: {
        pageTitle: "Werde bezahlt, um zu teilen!",
        pageDescription: "Werde Teil unserer Mission und verbreite das Gute (Khayr). Das Nejat Ambassador-Programm gibt dir die Möglichkeit, deine Geschwister im Glauben an wertvollem Wissen teilhaben zu lassen. Als Dank für deine Unterstützung belohnen wir dich mit einer Provision von 15% auf alle Verkäufe. Teile den Segen und werde dafür belohnt.",
        backToFeatures: "Zurück zu den Funktionen",
        formTitle: "Werde ein Nejat Ambassador",
        formDescription: "Wir suchen leidenschaftliche Muslime, die uns helfen, unsere Botschaft zu verbreiten. Fülle das Formular aus, um dich zu bewerben.",
        firstName: "Vorname",
        lastName: "Nachname",
        email: "E-Mail",
        why: "Warum möchtest du ein Ambassador sein?",
        whyPlaceholder: "Erzähle uns kurz von deiner Motivation...",
        socials: "Deine Social-Media-Kanäle (optional)",
        submit: "Bewerbung absenden",
        submitting: "Wird gesendet...",
        applicationSent: "Bewerbung gesendet!",
        applicationSentDesc: "Vielen Dank! Wir werden deine Bewerbung prüfen und uns bei dir melden.",
        alreadyApplied: "Du hast dich bereits beworben.",
        alreadyAppliedDesc: "Dein Antrag wird derzeit geprüft. Wir danken dir für deine Geduld.",
        isAmbassador: "Willkommen im Programm!",
        isAmbassadorDesc: "Du bist bereits ein Nejat Ambassador. Besuche dein Dashboard, um deinen Fortschritt zu sehen.",
        dashboard: "Zum Ambassador Dashboard",
        alreadyAmbassadorLogin: "Bereits Ambassador? Anmelden"
    },
    en: {
        pageTitle: "Ready to get paid?",
        pageDescription: "The Nejat Ambassador program allows you to share to your network, AND get paid 15% of those shares. Yes, you read that right: Get paid to give your friends a deal!",
        backToFeatures: "Back to Features",
        formTitle: "Become a Nejat Ambassador",
        formDescription: "We are looking for passionate Muslims to help us spread our message. Fill out the form to apply.",
        firstName: "First Name",
        lastName: "Last Name",
        email: "Email",
        why: "Why do you want to be an ambassador?",
        whyPlaceholder: "Briefly tell us about your motivation...",
        socials: "Your Social Media Channels (optional)",
        submit: "Submit Application",
        submitting: "Submitting...",
        applicationSent: "Application Sent!",
        applicationSentDesc: "Thank you! We will review your application and get back to you.",
        alreadyApplied: "You have already applied.",
        alreadyAppliedDesc: "Your application is currently under review. Thank you for your patience.",
        isAmbassador: "Welcome to the Program!",
        isAmbassadorDesc: "You are already a Nejat Ambassador. Visit your dashboard to see your progress.",
        dashboard: "Go to Ambassador Dashboard",
        alreadyAmbassadorLogin: "Already an ambassador? Login"
    }
};

const formSchema = z.object({
  firstName: z.string().min(2, "First name is required."),
  lastName: z.string().min(2, "Last name is required."),
  email: z.string().email(),
  why: z.string().min(20, "Please tell us a bit more about your motivation.").max(500),
  socials: z.object({
      tiktok: z.string().optional(),
      instagram: z.string().optional(),
      youtube: z.string().optional(),
      facebook: z.string().optional(),
      twitter: z.string().optional(),
      linkedin: z.string().optional(),
  }).optional(),
});


export default function AmbassadorPage() {
    const { language } = useLanguage();
    const c = content[language] || content.de;
    const { toast } = useToast();
    const [user, loadingAuth] = useAuthState(auth);
    const [applicationStatus, setApplicationStatus] = useState<'idle' | 'pending' | 'approved'>('idle');
    const [loadingStatus, setLoadingStatus] = useState(true);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            why: "",
            socials: {},
        }
    });
    
    useEffect(() => {
        if(user) {
            form.setValue('email', user.email || '');
            const nameParts = user.displayName?.split(' ') || [];
            form.setValue('firstName', nameParts[0] || '');
            form.setValue('lastName', nameParts.slice(1).join(' ') || '');
        }
    }, [user, form])

    useEffect(() => {
        if (!user) {
            setLoadingStatus(false);
            return;
        }

        const ambassadorDocRef = doc(db, "users", user.uid, "private", "ambassador");
        const unsubscribe = onSnapshot(ambassadorDocRef, (docSnap) => {
            if (docSnap.exists() && docSnap.data().status === 'approved') {
                setApplicationStatus('approved');
            } else {
                 const q = query(collection(db, "ambassadorApplications"), where("userId", "==", user.uid), where("status", "==", "pending"));
                 getDocs(q).then(querySnapshot => {
                    if (!querySnapshot.empty) {
                        setApplicationStatus('pending');
                    } else {
                        setApplicationStatus('idle');
                    }
                });
            }
            setLoadingStatus(false);
        });

        return () => unsubscribe();
    }, [user]);

    const onSubmit = async (data: z.infer<typeof formSchema>) => {
        if (!user) return;
        try {
            await addDoc(collection(db, "ambassadorApplications"), {
                userId: user.uid,
                status: 'pending',
                ...data,
                createdAt: new Date(),
            });
            toast({
                title: c.applicationSent,
                description: c.applicationSentDesc,
            });
            setApplicationStatus('pending');
            form.reset();
        } catch (error) {
            console.error(error);
            toast({
                title: 'Error',
                description: 'Something went wrong.',
                variant: 'destructive',
            })
        }
    }

    const renderContent = () => {
        if(loadingStatus || loadingAuth) {
            return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin" /></div>
        }
        
        if (applicationStatus === 'approved') {
            return (
                <div className="text-center p-8">
                    <PartyPopper className="h-16 w-16 mx-auto text-primary mb-4" />
                    <h2 className="text-2xl font-bold">{c.isAmbassador}</h2>
                    <p className="text-muted-foreground">{c.isAmbassadorDesc}</p>
                    <Button asChild className="mt-4"><Link href="/profile#ambassador">{c.dashboard}</Link></Button>
                </div>
            )
        }

        if (applicationStatus === 'pending') {
             return (
                <div className="text-center p-8">
                    <Mail className="h-16 w-16 mx-auto text-primary mb-4" />
                    <h2 className="text-2xl font-bold">{c.alreadyApplied}</h2>
                    <p className="text-muted-foreground">{c.alreadyAppliedDesc}</p>
                </div>
            )
        }
        
        return (
             <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField control={form.control} name="firstName" render={({ field }) => ( <FormItem><FormLabel>{c.firstName}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                        <FormField control={form.control} name="lastName" render={({ field }) => ( <FormItem><FormLabel>{c.lastName}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
                    </div>
                     <FormField control={form.control} name="email" render={({ field }) => ( <FormItem><FormLabel>{c.email}</FormLabel><FormControl><Input type="email" {...field} disabled={!!user} /></FormControl><FormMessage /></FormItem> )} />
                    <FormField control={form.control} name="why" render={({ field }) => ( <FormItem><FormLabel>{c.why}</FormLabel><FormControl><textarea className="w-full p-2 border rounded-md" placeholder={c.whyPlaceholder} {...field} rows={4}></textarea></FormControl><FormMessage /></FormItem> )} />

                    <div>
                        <h3 className="text-lg font-semibold mb-2">{c.socials}</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                             <FormField control={form.control} name="socials.tiktok" render={({ field }) => ( <FormItem><FormLabel>TikTok</FormLabel><FormControl><div className="relative flex items-center"><span className="absolute left-3">@</span><Input className="pl-8" {...field} /></div></FormControl></FormItem> )} />
                             <FormField control={form.control} name="socials.instagram" render={({ field }) => ( <FormItem><FormLabel>Instagram</FormLabel><FormControl><div className="relative flex items-center"><span className="absolute left-3">@</span><Input className="pl-8" {...field} /></div></FormControl></FormItem> )} />
                              <FormField control={form.control} name="socials.youtube" render={({ field }) => ( <FormItem><FormLabel>YouTube</FormLabel><FormControl><div className="relative flex items-center"><span className="absolute left-3">@</span><Input className="pl-8" {...field} /></div></FormControl></FormItem> )} />
                             <FormField control={form.control} name="socials.facebook" render={({ field }) => ( <FormItem><FormLabel>Facebook</FormLabel><FormControl><div className="relative flex items-center"><span className="absolute left-3">@</span><Input className="pl-8" {...field} /></div></FormControl></FormItem> )} />
                        </div>
                    </div>
                     <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
                         {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                         {form.formState.isSubmitting ? c.submitting : c.submit}
                    </Button>
                </form>
            </Form>
        )

    }

    return (
        <div className="container mx-auto px-4 py-8">
            <Button asChild variant="ghost" className="mb-8">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {c.backToFeatures}
                </Link>
            </Button>
            <header className="text-center mb-12">
                <h1 className="text-4xl font-bold tracking-tight text-primary">{c.pageTitle}</h1>
                <p className="text-muted-foreground mt-2 text-lg max-w-3xl mx-auto">{c.pageDescription}</p>
                <Button variant="link" asChild className="mt-2">
                    <Link href="/login">{c.alreadyAmbassadorLogin}</Link>
                </Button>
            </header>

            <div className="max-w-2xl mx-auto">
                <Card>
                    <CardHeader>
                        <CardTitle>{c.formTitle}</CardTitle>
                        <CardDescription>{c.formDescription}</CardDescription>
                    </CardHeader>
                    <CardContent>
                       {renderContent()}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

    
