"use client"

import { Suspense, useState, useEffect, useRef } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '@/lib/firebase';
import {
    Loader2,
    Save,
    Share2,
    Download,
    CreditCard,
    CheckCircle2,
    Languages,
    Smartphone,
    Check,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/components/language-provider';
import { updateProfile, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from "firebase/auth";
import { useToast } from '@/hooks/use-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTheme } from '@/components/theme-provider';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { doc, getDoc, DocumentData } from 'firebase/firestore';
import { toBlob } from 'html-to-image';
import { Logo } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useSubscription } from '@/hooks/use-subscription';

const content = {
    de: {
        title: "Dein Profil",
        description: "Verwalte hier deine Kontoinformationen und personalisiere dein Erlebnis.",
        loading: "Profil wird geladen...",
        updateProfile: "Profil aktualisieren",
        name: "Name",
        email: "E-Mail",
        update: "Aktualisieren",
        profileUpdated: "Profil aktualisiert",
        profileUpdateSuccess: "Dein Name wurde erfolgreich geändert.",
        profileUpdateError: "Fehler beim Aktualisieren des Profils.",
        changePassword: "Passwort ändern",
        currentPassword: "Aktuelles Passwort",
        newPassword: "Neues Passwort",
        confirmNewPassword: "Neues Passwort bestätigen",
        passwordUpdated: "Passwort aktualisiert",
        passwordUpdateSuccess: "Dein Passwort wurde erfolgreich geändert.",
        passwordMismatch: "Die neuen Passwörter stimmen nicht überein.",
        passwordUpdateError: "Fehler beim Aktualisieren des Passworts. Möglicherweise musst du dich erneut anmelden.",
        reAuthRequired: "Bitte gib dein aktuelles Passwort ein, um diese Aktion zu bestätigen.",
        loginRequired: "Du musst angemeldet sein, um dein Profil zu sehen.",
        login: "Anmelden",
        themeSettings: "Theme-Einstellungen",
        themeDescription: "Wähle dein bevorzugtes Farbschema für die App.",
        saveTheme: "Theme speichern",
        themeSaved: "Theme gespeichert",
        languageSettings: "Spracheinstellungen",
        languageDescription: "Verwende automatisch deine Gerätesprache oder lege eine feste Sprache für die App fest.",
        useDeviceLanguage: "Gerätesprache verwenden",
        deviceLanguageDetected: "Erkannte Gerätesprache",
        deviceLanguageFallback: "Nicht unterstützt – Standard",
        languageSaved: "Sprache aktualisiert",
        languageSavedSystem: "Die App folgt jetzt automatisch deiner Gerätesprache.",
        languageSavedManual: "Feste App-Sprache gespeichert.",
        themes: {
            light: "Hell",
            dark: "Dunkel",
            rose: "Rose",
            blue: "Blau",
            black: "Schwarz",
        },
        manageSubscription: "Abonnement verwalten",
        subscriptionDescription: "Zeige deinen aktuellen Plan an, ändere dein Abonnement oder kündige es.",
        manageSubButton: "Pläne ansehen & upgraden",
        openStripePortal: "Zahlungen & Abo verwalten (Stripe)",
        openingPortal: "Stripe Portal wird geöffnet...",
        portalError: "Stripe Billing-Portal konnte nicht geöffnet werden.",
        currentPlanLabel: "Aktueller Plan:",
        freePlan: "Kostenlos",
        statusActive: "Aktiv",
        statusCanceled: "Gekündigt",
        statusPastDue: "Zahlung ausstehend",
        renewsOn: "Verlängert sich am",
        endsOn: "Läuft ab am",
        monthly: "Monatlich",
        yearly: "Jährlich",
        checkoutSuccessTitle: "Abonnement aktiviert!",
        checkoutSuccessDesc: "Vielen Dank für deine Unterstützung. Dein Abonnement wurde erfolgreich über Stripe bestätigt.",
        verifyingCheckout: "Stripe-Zahlung wird bestätigt...",
        contactSupport: "Support kontaktieren",
        contactSupportDescription: "Brauchst du Hilfe? Wende dich an unser Support-Team.",
        contactButton: "Zur Kontaktseite",
        ambassadorDashboard: "Ambassador Dashboard",
        ambassadorDescription: "Dein Empfehlungslink und deine Statistiken.",
        referralLink: "Dein Empfehlungslink:",
        copyLink: "Link kopieren",
        badge: "Badge",
        downloadBadge: "Badge herunterladen",
        shareBadge: "Badge teilen",
        copied: "Link kopiert!",
        shareError: "Teilen fehlgeschlagen.",
        downloadError: "Download fehlgeschlagen."
    },
    en: {
        title: "Your Profile",
        description: "Manage your account information and personalize your experience here.",
        loading: "Loading profile...",
        updateProfile: "Update Profile",
        name: "Name",
        email: "Email",
        update: "Update",
        profileUpdated: "Profile Updated",
        profileUpdateSuccess: "Your name has been successfully updated.",
        profileUpdateError: "Error updating profile.",
        changePassword: "Change Password",
        currentPassword: "Current Password",
        newPassword: "New Password",
        confirmNewPassword: "Confirm New Password",
        passwordUpdated: "Password Updated",
        passwordUpdateSuccess: "Your password has been successfully updated.",
        passwordMismatch: "The new passwords do not match.",
        passwordUpdateError: "Error updating password. You may need to log in again.",
        reAuthRequired: "Please enter your current password to confirm this action.",
        loginRequired: "You need to be logged in to view your profile.",
        login: "Login",
        themeSettings: "Theme Settings",
        themeDescription: "Choose your preferred color scheme for the app.",
        saveTheme: "Save Theme",
        themeSaved: "Theme Saved",
        languageSettings: "Language Settings",
        languageDescription: "Automatically follow your device language or choose a fixed language for the app.",
        useDeviceLanguage: "Use device language",
        deviceLanguageDetected: "Detected device language",
        deviceLanguageFallback: "Unsupported – fallback",
        languageSaved: "Language Updated",
        languageSavedSystem: "The app now automatically follows your device language.",
        languageSavedManual: "Fixed app language saved.",
        themes: {
            light: "Light",
            dark: "Dark",
            rose: "Rose",
            blue: "Blue",
            black: "Black",
        },
        manageSubscription: "Manage Subscription",
        subscriptionDescription: "View your current plan, change your subscription, or cancel it.",
        manageSubButton: "View Plans & Upgrade",
        openStripePortal: "Manage Billing & Cancel (Stripe)",
        openingPortal: "Opening Stripe Portal...",
        portalError: "Could not open Stripe Billing Portal.",
        currentPlanLabel: "Current Plan:",
        freePlan: "Free",
        statusActive: "Active",
        statusCanceled: "Canceled",
        statusPastDue: "Past Due",
        renewsOn: "Renews on",
        endsOn: "Ends on",
        monthly: "Monthly",
        yearly: "Yearly",
        checkoutSuccessTitle: "Subscription Activated!",
        checkoutSuccessDesc: "Thank you for your support. Your subscription has been verified via Stripe.",
        verifyingCheckout: "Confirming Stripe payment...",
        contactSupport: "Contact Support",
        contactSupportDescription: "Need help? Contact our support team.",
        contactButton: "Go to Contact Page",
        ambassadorDashboard: "Ambassador Dashboard",
        ambassadorDescription: "Your referral link and statistics.",
        referralLink: "Your Referral Link:",
        copyLink: "Copy Link",
        badge: "Badge",
        downloadBadge: "Download Badge",
        shareBadge: "Share Badge",
        copied: "Link copied!",
        shareError: "Sharing failed.",
        downloadError: "Download failed."
    }
};

function ProfilePageContent() {
    const {
        language,
        preference: languagePreference,
        deviceLanguage,
        rawDeviceLanguage,
        isDeviceLanguageSupported,
        setLanguagePreference,
    } = useLanguage();
    const c = content[language];
    const { toast } = useToast();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { theme, setTheme } = useTheme();
    const badgeRef = useRef<HTMLDivElement>(null);

    const [user, loadingAuth] = useAuthState(auth);
    const { subscription, isActive } = useSubscription();
    const [name, setName] = useState('');
    const [isUpdatingName, setIsUpdatingName] = useState(false);
    const [isAmbassador, setIsAmbassador] = useState(false);
    const [referralCode, setReferralCode] = useState<string | null>(null);
    const [userData, setUserData] = useState<DocumentData | null>(null);

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

    const [selectedTheme, setSelectedTheme] = useState(theme);
    const [isVerifyingCheckout, setIsVerifyingCheckout] = useState(false);
    const [checkoutConfirmed, setCheckoutConfirmed] = useState(false);
    const [isOpeningPortal, setIsOpeningPortal] = useState(false);
    const verifiedSessionRef = useRef<string | null>(null);

    const successParam = searchParams.get('success');
    const sessionIdParam = searchParams.get('session_id');

    useEffect(() => {
        if (user) {
            setName(user.displayName || '');
            const checkUserData = async () => {
                const userDocRef = doc(db, 'users', user.uid);
                const userDocSnap = await getDoc(userDocRef);
                if (userDocSnap.exists()) {
                    setUserData(userDocSnap.data());
                }

                const ambassadorDocRef = doc(db, 'users', user.uid, 'private', 'ambassador');
                const ambassadorDocSnap = await getDoc(ambassadorDocRef);
                if (ambassadorDocSnap.exists() && ambassadorDocSnap.data().status === 'approved') {
                    setIsAmbassador(true);
                    setReferralCode(ambassadorDocSnap.data().referralCode);
                }
            };
            checkUserData();
        }
        if (!loadingAuth && !user) {
            router.push('/login');
        }
    }, [user, loadingAuth, router]);

    useEffect(() => {
        if (!user || successParam !== 'true') return;
        if (!sessionIdParam) {
            setCheckoutConfirmed(true);
            return;
        }
        if (verifiedSessionRef.current === sessionIdParam) return;
        verifiedSessionRef.current = sessionIdParam;

        let cancelled = false;
        const verifyCheckout = async () => {
            setIsVerifyingCheckout(true);
            try {
                const idToken = await user.getIdToken();
                const res = await fetch('/api/stripe/verify-session', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${idToken}`,
                    },
                    body: JSON.stringify({ sessionId: sessionIdParam }),
                });
                const data = await res.json();
                if (!cancelled && res.ok && data?.verified) {
                    setCheckoutConfirmed(true);
                    toast({
                        title: c.checkoutSuccessTitle,
                        description: c.checkoutSuccessDesc,
                    });
                }
            } catch (err) {
                console.warn('Checkout session verification error:', err);
            } finally {
                if (!cancelled) {
                    setIsVerifyingCheckout(false);
                }
            }
        };

        verifyCheckout();
        return () => {
            cancelled = true;
        };
    }, [user, successParam, sessionIdParam, toast, c.checkoutSuccessTitle, c.checkoutSuccessDesc]);

    useEffect(() => {
        setSelectedTheme(theme);
    }, [theme]);

    const handleNameUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !name.trim()) return;

        setIsUpdatingName(true);
        try {
            await updateProfile(user, { displayName: name });
            toast({ title: c.profileUpdated, description: c.profileUpdateSuccess });
        } catch (error) {
            toast({ variant: 'destructive', title: "Error", description: c.profileUpdateError });
            console.error(error);
        } finally {
            setIsUpdatingName(false);
        }
    };

    const handlePasswordUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !currentPassword || !newPassword) return;
        if (newPassword !== confirmNewPassword) {
            toast({ variant: 'destructive', title: "Error", description: c.passwordMismatch });
            return;
        }

        setIsUpdatingPassword(true);
        try {
            if (user.email) {
                const credential = EmailAuthProvider.credential(user.email, currentPassword);
                await reauthenticateWithCredential(user, credential);
                await updatePassword(user, newPassword);
                toast({ title: c.passwordUpdated, description: c.passwordUpdateSuccess });
                setCurrentPassword('');
                setNewPassword('');
                setConfirmNewPassword('');
            }
        } catch (error) {
            toast({ variant: 'destructive', title: "Error", description: c.passwordUpdateError });
            console.error(error);
        } finally {
            setIsUpdatingPassword(false);
        }
    };

    const handleThemeSave = () => {
        setTheme(selectedTheme);
        toast({ title: c.themeSaved });
    };

    const handleOpenBillingPortal = async () => {
        if (!user) return;
        setIsOpeningPortal(true);
        try {
            const idToken = await user.getIdToken();
            const res = await fetch('/api/stripe/portal', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${idToken}`,
                },
            });
            const data = await res.json();
            if (!res.ok || !data?.url) {
                throw new Error(data?.error || c.portalError);
            }
            window.location.href = data.url;
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: error instanceof Error ? error.message : c.portalError,
            });
            setIsOpeningPortal(false);
        }
    };

    const handleCopyLink = () => {
        if (!referralCode) return;
        const link = `${window.location.origin}/signup?ref=${referralCode}`;
        navigator.clipboard.writeText(link);
        toast({ description: c.copied });
    };

    const handleShareBadge = async () => {
        if (!badgeRef.current) return;
        try {
            const blob = await toBlob(badgeRef.current, { pixelRatio: 2 });
            if (!blob) return;

            const file = new File([blob], `nejat-ambassador-badge.png`, { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: 'Nejat Ambassador',
                    text: `Ich bin jetzt ein Nejat Ambassador!`,
                });
            } else {
                toast({ variant: 'destructive', description: c.shareError });
            }
        } catch (e) {
            console.error(e);
            toast({ variant: 'destructive', description: c.shareError });
        }
    };

    const handleDownloadBadge = async () => {
        if (!badgeRef.current) return;
        try {
            const dataUrl = await toBlob(badgeRef.current, { pixelRatio: 2 });
            if (!dataUrl) return;
            const link = document.createElement('a');
            link.download = 'nejat-ambassador-badge.png';
            link.href = URL.createObjectURL(dataUrl);
            link.click();
        } catch (e) {
            console.error(e);
            toast({ variant: 'destructive', description: c.downloadError });
        }
    };

    const subscriptionLink = userData?.country === 'ET' ? '/et-pricing' : '/subscribe';

    const formatPeriodEnd = () => {
        if (!subscription?.current_period_end || typeof subscription.current_period_end.toDate !== 'function') {
            return null;
        }
        return subscription.current_period_end
            .toDate()
            .toLocaleDateString(language === 'de' ? 'de-DE' : 'en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
            });
    };

    if (loadingAuth || !user) {
        return (
            <div className="flex-grow flex items-center justify-center p-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }

    const periodEndStr = formatPeriodEnd();

    return (
        <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 max-w-2xl">
            <header className="text-center mb-4 sm:mb-6">
                <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
                <p className="text-muted-foreground mt-2 text-lg">{c.description}</p>
            </header>

            <div className="space-y-8">
                {isVerifyingCheckout && (
                    <Alert>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <AlertTitle>{c.verifyingCheckout}</AlertTitle>
                    </Alert>
                )}

                {checkoutConfirmed && (
                    <Alert className="border-green-500/50 bg-green-500/10">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <AlertTitle>{c.checkoutSuccessTitle}</AlertTitle>
                        <AlertDescription>{c.checkoutSuccessDesc}</AlertDescription>
                    </Alert>
                )}

                {isAmbassador && (
                    <Card id="ambassador">
                        <CardHeader>
                            <CardTitle>{c.ambassadorDashboard}</CardTitle>
                            <CardDescription>{c.ambassadorDescription}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label>{c.referralLink}</Label>
                                <div className="flex gap-2">
                                    <Input readOnly value={`${window.location.origin}/signup?ref=${referralCode}`} />
                                    <Button onClick={handleCopyLink}>{c.copyLink}</Button>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                                <div>
                                    <Label>{c.badge}</Label>
                                    <div ref={badgeRef} className="p-4 bg-background rounded-lg border flex flex-col items-center justify-center gap-2">
                                        <Logo className="h-16 w-16 text-primary" />
                                        <h3 className="font-bold text-lg">{user.displayName}</h3>
                                        <Badge>Nejat Ambassador</Badge>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <Button onClick={handleDownloadBadge} variant="outline"><Download className="mr-2 h-4 w-4" /> {c.downloadBadge}</Button>
                                    <Button onClick={handleShareBadge} variant="outline"><Share2 className="mr-2 h-4 w-4" /> {c.shareBadge}</Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle>{c.manageSubscription}</CardTitle>
                        <CardDescription>{c.subscriptionDescription}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="text-muted-foreground">{c.currentPlanLabel}</span>
                            <Badge variant={isActive ? 'default' : 'secondary'} className="capitalize">
                                {subscription?.planId ? subscription.planId : c.freePlan}
                            </Badge>
                            {subscription && (
                                <Badge
                                    variant={isActive ? 'outline' : 'destructive'}
                                    className={cn(isActive && 'border-green-500 text-green-600')}
                                >
                                    {isActive
                                        ? c.statusActive
                                        : subscription.status === 'past_due'
                                            ? c.statusPastDue
                                            : c.statusCanceled}
                                </Badge>
                            )}
                            {subscription?.interval && isActive && (
                                <Badge variant="secondary">
                                    {subscription.interval === 'year' ? c.yearly : c.monthly}
                                </Badge>
                            )}
                        </div>
                        {periodEndStr && isActive && (
                            <p className="text-sm text-muted-foreground">
                                {subscription?.cancelAtPeriodEnd ? c.endsOn : c.renewsOn}: {periodEndStr}
                            </p>
                        )}
                        <div className="flex flex-wrap gap-3">
                            <Button asChild>
                                <Link href={subscriptionLink}>{c.manageSubButton}</Link>
                            </Button>
                            {subscription && userData?.country !== 'ET' && (
                                <Button
                                    variant="outline"
                                    onClick={handleOpenBillingPortal}
                                    disabled={isOpeningPortal}
                                >
                                    {isOpeningPortal ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                        <CreditCard className="mr-2 h-4 w-4" />
                                    )}
                                    {isOpeningPortal ? c.openingPortal : c.openStripePortal}
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{c.updateProfile}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleNameUpdate} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">{c.email}</Label>
                                <Input id="email" type="text" value={user.email ?? ''} disabled />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="name">{c.name}</Label>
                                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
                            </div>
                            <Button type="submit" disabled={isUpdatingName || name === user.displayName}>
                                {isUpdatingName && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                <Save className="mr-2 h-4 w-4" />
                                {c.update}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{c.changePassword}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handlePasswordUpdate} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="currentPassword">{c.currentPassword}</Label>
                                <Input id="currentPassword" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="••••••••" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="newPassword">{c.newPassword}</Label>
                                <Input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirmNewPassword">{c.confirmNewPassword}</Label>
                                <Input id="confirmNewPassword" type="password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} placeholder="••••••••" />
                            </div>
                            <Button type="submit" disabled={isUpdatingPassword || !currentPassword || !newPassword}>
                                {isUpdatingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                <Save className="mr-2 h-4 w-4" />
                                {c.update}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Languages className="h-5 w-5 text-primary" />
                            {c.languageSettings}
                        </CardTitle>
                        <CardDescription>{c.languageDescription}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <Button
                                type="button"
                                variant={languagePreference === 'system' ? 'default' : 'outline'}
                                className="h-auto py-3 px-4 flex flex-col items-start gap-1 text-left justify-between"
                                onClick={() => {
                                    setLanguagePreference('system');
                                    toast({ title: c.languageSaved, description: c.languageSavedSystem });
                                }}
                            >
                                <span className="flex items-center justify-between w-full font-medium">
                                    <span className="flex items-center gap-2">
                                        <Smartphone className="h-4 w-4 shrink-0" />
                                        {c.useDeviceLanguage}
                                    </span>
                                    {languagePreference === 'system' && <Check className="h-4 w-4 shrink-0" />}
                                </span>
                                <span
                                    className={cn(
                                        'text-xs font-normal',
                                        languagePreference === 'system'
                                            ? 'text-primary-foreground/80'
                                            : 'text-muted-foreground'
                                    )}
                                >
                                    {isDeviceLanguageSupported
                                        ? `${c.deviceLanguageDetected}: ${deviceLanguage === 'de' ? 'Deutsch' : 'English'} (${rawDeviceLanguage})`
                                        : `${c.deviceLanguageFallback}: ${deviceLanguage === 'de' ? 'Deutsch' : 'English'} (${rawDeviceLanguage})`}
                                </span>
                            </Button>

                            <Button
                                type="button"
                                variant={languagePreference === 'de' ? 'default' : 'outline'}
                                className="h-auto py-3 px-4 flex items-center justify-between"
                                onClick={() => {
                                    setLanguagePreference('de');
                                    toast({ title: c.languageSaved, description: c.languageSavedManual });
                                }}
                            >
                                <span className="font-medium">Deutsch</span>
                                {languagePreference === 'de' && <Check className="h-4 w-4 shrink-0" />}
                            </Button>

                            <Button
                                type="button"
                                variant={languagePreference === 'en' ? 'default' : 'outline'}
                                className="h-auto py-3 px-4 flex items-center justify-between"
                                onClick={() => {
                                    setLanguagePreference('en');
                                    toast({ title: c.languageSaved, description: c.languageSavedManual });
                                }}
                            >
                                <span className="font-medium">English</span>
                                {languagePreference === 'en' && <Check className="h-4 w-4 shrink-0" />}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{c.themeSettings}</CardTitle>
                        <CardDescription>{c.themeDescription}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-wrap gap-4">
                            {(['light', 'dark'] as const).map((themeKey) => (
                                <Button
                                    key={themeKey}
                                    variant={selectedTheme === themeKey ? 'default' : 'outline'}
                                    onClick={() => setSelectedTheme(themeKey)}
                                    className={cn("capitalize")}
                                >
                                    {c.themes[themeKey]}
                                </Button>
                            ))}
                        </div>
                        <Button onClick={handleThemeSave} disabled={selectedTheme === theme}>
                            <Save className="mr-2 h-4 w-4" />
                            {c.saveTheme}
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{c.contactSupport}</CardTitle>
                        <CardDescription>{c.contactSupportDescription}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild variant="outline">
                            <Link href="/contact">{c.contactButton}</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export default function ProfilePage() {
    return (
        <Suspense
            fallback={
                <div className="flex-grow flex items-center justify-center p-4">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                </div>
            }
        >
            <ProfilePageContent />
        </Suspense>
    );
}
