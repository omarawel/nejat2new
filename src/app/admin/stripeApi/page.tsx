"use client"

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, CreditCard, CheckCircle2, AlertTriangle, Copy, Sparkles } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
    DYNAMIC_STRIPE_PLANS,
    VALID_PLAN_IDS,
    formatEuroCents,
    parsePriceStringToCents,
} from '@/lib/stripe-plans';
import { getSubscriptionPlans, type SubscriptionPlan } from '@/lib/subscriptions';

interface StripeConfigStatus {
    dynamicCheckoutReady: boolean;
    webhookReady: boolean;
    publishableKeyReady: boolean;
}

const content = {
    de: {
        title: "Dynamische Stripe-Zahlungen",
        description: "Abonnements werden automatisch über Stripe Checkout (price_data) erstellt – es werden keine statischen Preis-IDs oder Payment Links mehr benötigt.",
        accessDenied: "Zugriff verweigert",
        noAccess: "Du hast keine Berechtigung, auf diese Seite zuzugreifen.",
        goHome: "Zur Startseite",
        envCardTitle: "Umgebungsvariablen-Status (.env)",
        envCardDesc: "Schlüssel werden sicher serverseitig aus den Umgebungsvariablen geladen.",
        secretKeyLabel: "Geheimer Schlüssel (STRIPE_SECRET_KEY)",
        webhookSecretLabel: "Webhook-Geheimnis (STRIPE_WEBHOOK_SECRET)",
        publishableKeyLabel: "Öffentlicher Schlüssel (NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)",
        configured: "Konfiguriert",
        missing: "Fehlt in .env",
        webhookCardTitle: "Webhook-Endpunkt",
        webhookCardDesc: "Trage diese URL in deinem Stripe Dashboard unter Entwickler → Webhooks ein.",
        copyUrl: "URL kopieren",
        copied: "Webhook-URL kopiert!",
        eventsLabel: "Erforderliche Events:",
        plansTitle: "Dynamische Abo-Pläne",
        plansDesc: "Preise werden automatisch aus der Plankonfiguration generiert. Du kannst Anzeige-Preise jederzeit unter Abonnements anpassen.",
        managePlans: "Pläne bearbeiten",
        planName: "Plan",
        monthlyPrice: "Monatlich (dynamisch)",
        yearlyPrice: "Jährlich (dynamisch)",
        aiLimit: "KI-Anfragen/Monat",
        mode: "Checkout-Modus",
        dynamicBadge: "Dynamisch (price_data)",
    },
    en: {
        title: "Dynamic Stripe Payments",
        description: "Subscriptions are created automatically via Stripe Checkout (price_data) — static Price IDs and Payment Links are no longer needed.",
        accessDenied: "Access Denied",
        noAccess: "You do not have permission to access this page.",
        goHome: "Go to Homepage",
        envCardTitle: "Environment Variables Status (.env)",
        envCardDesc: "Keys are loaded securely on the server from environment variables.",
        secretKeyLabel: "Secret Key (STRIPE_SECRET_KEY)",
        webhookSecretLabel: "Webhook Secret (STRIPE_WEBHOOK_SECRET)",
        publishableKeyLabel: "Publishable Key (NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)",
        configured: "Configured",
        missing: "Missing in .env",
        webhookCardTitle: "Webhook Endpoint",
        webhookCardDesc: "Configure this URL in your Stripe Dashboard under Developers → Webhooks.",
        copyUrl: "Copy URL",
        copied: "Webhook URL copied!",
        eventsLabel: "Required events:",
        plansTitle: "Dynamic Subscription Plans",
        plansDesc: "Prices are generated automatically from your plan configuration. You can edit plan display prices anytime under Subscriptions.",
        managePlans: "Edit Plans",
        planName: "Plan",
        monthlyPrice: "Monthly (dynamic)",
        yearlyPrice: "Yearly (dynamic)",
        aiLimit: "AI Requests/Month",
        mode: "Checkout Mode",
        dynamicBadge: "Dynamic (price_data)",
    }
};

export default function StripeApiPage() {
    const { language } = useLanguage();
    const c = content[language];
    const router = useRouter();
    const { toast } = useToast();

    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
    const [stripeStatus, setStripeStatus] = useState<StripeConfigStatus | null>(null);
    const [webhookUrl, setWebhookUrl] = useState('/api/stripe/webhook');

    useEffect(() => {
        if (typeof window !== 'undefined') {
            setWebhookUrl(`${window.location.origin}/api/stripe/webhook`);
        }
    }, []);

    useEffect(() => {
        if (loadingAuth) return;
        if (!user) {
            router.push('/login');
            return;
        }

        let unsubscribe = () => {};

        const checkAdminAndFetchData = async () => {
            const isAdm = await isAdmin(user.uid);
            setUserIsAdmin(isAdm);
            if (isAdm) {
                fetch('/api/stripe/config')
                    .then((res) => res.json())
                    .then((data) => setStripeStatus(data))
                    .catch(() => setStripeStatus(null));

                unsubscribe = getSubscriptionPlans((fetchedPlans) => {
                    setPlans(fetchedPlans);
                    setLoading(false);
                });
            } else {
                setLoading(false);
            }
        };

        checkAdminAndFetchData();

        return () => {
            unsubscribe();
        };
    }, [user, loadingAuth, router]);

    const handleCopyWebhook = () => {
        navigator.clipboard.writeText(webhookUrl);
        toast({ title: c.copied });
    };

    if (loadingAuth || loading) {
        return (
            <div className="flex-grow flex items-center justify-center p-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }

    if (!userIsAdmin) {
        return (
            <div className="flex-grow flex flex-col items-center justify-center p-4 text-center">
                <Card className="max-w-md">
                    <CardHeader>
                        <CardTitle>{c.accessDenied}</CardTitle>
                        <CardDescription>{c.noAccess}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild>
                            <Link href="/">{c.goHome}</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const renderStatusBadge = (ready?: boolean) =>
        ready ? (
            <Badge className="bg-green-600 hover:bg-green-600 text-white gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {c.configured}
            </Badge>
        ) : (
            <Badge variant="destructive" className="gap-1">
                <AlertTriangle className="h-3.5 w-3.5" />
                {c.missing}
            </Badge>
        );

    return (
        <div className="container mx-auto px-4 py-8 space-y-8">
            <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight text-primary flex items-center gap-2">
                        <CreditCard /> {c.title}
                    </h1>
                    <p className="text-muted-foreground mt-2 text-lg max-w-3xl">{c.description}</p>
                </div>
                <Button asChild variant="outline">
                    <Link href="/admin/subscriptions">{c.managePlans}</Link>
                </Button>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>{c.envCardTitle}</CardTitle>
                        <CardDescription>{c.envCardDesc}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between gap-2 border-b pb-3">
                            <span className="text-sm font-medium">{c.secretKeyLabel}</span>
                            {renderStatusBadge(stripeStatus?.dynamicCheckoutReady)}
                        </div>
                        <div className="flex items-center justify-between gap-2 border-b pb-3">
                            <span className="text-sm font-medium">{c.webhookSecretLabel}</span>
                            {renderStatusBadge(stripeStatus?.webhookReady)}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium">{c.publishableKeyLabel}</span>
                            {renderStatusBadge(stripeStatus?.publishableKeyReady)}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{c.webhookCardTitle}</CardTitle>
                        <CardDescription>{c.webhookCardDesc}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-2">
                            <code className="flex-1 rounded bg-muted px-3 py-2 text-xs break-all">
                                {webhookUrl}
                            </code>
                            <Button type="button" variant="outline" size="sm" onClick={handleCopyWebhook}>
                                <Copy className="h-4 w-4 mr-1" />
                                {c.copyUrl}
                            </Button>
                        </div>
                        <div className="space-y-1.5">
                            <p className="text-xs font-semibold text-muted-foreground">{c.eventsLabel}</p>
                            <div className="flex flex-wrap gap-1.5">
                                {[
                                    'checkout.session.completed',
                                    'customer.subscription.created',
                                    'customer.subscription.updated',
                                    'customer.subscription.deleted',
                                    'invoice.paid',
                                    'invoice.payment_failed',
                                ].map((evt) => (
                                    <Badge key={evt} variant="secondary" className="font-mono text-xs">
                                        {evt}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>{c.plansTitle}</CardTitle>
                    <CardDescription>{c.plansDesc}</CardDescription>
                </CardHeader>
                <CardContent className="p-0 overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{c.planName}</TableHead>
                                <TableHead>{c.monthlyPrice}</TableHead>
                                <TableHead>{c.yearlyPrice}</TableHead>
                                <TableHead>{c.aiLimit}</TableHead>
                                <TableHead className="text-right">{c.mode}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {VALID_PLAN_IDS.map((planId) => {
                                const canonical = DYNAMIC_STRIPE_PLANS[planId];
                                const fsPlan = plans.find((p) => p.id === planId);
                                const parsedMonthly = parsePriceStringToCents(fsPlan?.price);
                                const monthlyCents = parsedMonthly ?? canonical.monthlyAmountCents;
                                const yearlyCents = parsedMonthly
                                    ? parsedMonthly * 10
                                    : canonical.yearlyAmountCents;

                                return (
                                    <TableRow key={planId}>
                                        <TableCell className="font-semibold">
                                            {fsPlan?.name || canonical.names[language]}
                                            <span className="ml-2 text-xs text-muted-foreground font-mono">
                                                ({planId})
                                            </span>
                                        </TableCell>
                                        <TableCell>{formatEuroCents(monthlyCents, language)}</TableCell>
                                        <TableCell>{formatEuroCents(yearlyCents, language)}</TableCell>
                                        <TableCell>{fsPlan?.aiRequestLimit ?? canonical.aiRequestLimit}</TableCell>
                                        <TableCell className="text-right">
                                            <Badge variant="outline" className="gap-1">
                                                <Sparkles className="h-3 w-3 text-primary" />
                                                {c.dynamicBadge}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
