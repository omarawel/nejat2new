
"use client"

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, Edit, CreditCard } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getSubscriptionPlans, type SubscriptionPlan } from '@/lib/subscriptions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { StripeApiForm } from '@/components/admin/stripe-api-form';
import { useToast } from '@/hooks/use-toast';

const content = {
    de: {
        title: "Stripe API Verwaltung",
        description: "Bearbeite Stripe Preis-IDs und Zahlungslinks für deine Abonnementpläne.",
        backToDashboard: "Zurück zum Admin Dashboard",
        accessDenied: "Zugriff verweigert",
        noAccess: "Du hast keine Berechtigung, auf diese Seite zuzugreifen.",
        goHome: "Zur Startseite",
        loading: "Pläne werden geladen...",
        editPlan: "Plan bearbeiten",
        formDescription: "Aktualisiere die Stripe-Details für diesen Plan.",
        name: "Planname",
        priceIdMonthly: "Preis-ID (Monatlich)",
        priceIdYearly: "Preis-ID (Jährlich)",
        stripeLinkMonthly: "Zahlungslink (Monatlich)",
        stripeLinkYearly: "Zahlungslink (Jährlich)",
        actions: "Aktionen",
        noPlans: "Keine Pläne zur Konfiguration gefunden.",
    },
    en: {
        title: "Stripe API Management",
        description: "Edit Stripe Price IDs and Payment Links for your subscription plans.",
        backToDashboard: "Back to Admin Dashboard",
        accessDenied: "Access Denied",
        noAccess: "You do not have permission to access this page.",
        goHome: "Go to Homepage",
        loading: "Loading plans...",
        editPlan: "Edit Plan",
        formDescription: "Update the Stripe details for this plan.",
        name: "Plan Name",
        priceIdMonthly: "Price ID (Monthly)",
        priceIdYearly: "Price ID (Yearly)",
        stripeLinkMonthly: "Payment Link (Monthly)",
        stripeLinkYearly: "Payment Link (Yearly)",
        actions: "Actions",
        noPlans: "No plans found to configure.",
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
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
    
    useEffect(() => {
        if (loadingAuth) return;
        if (!user) {
            router.push('/login');
            return;
        }

        const checkAdminAndFetchData = async () => {
            const isAdm = await isAdmin(user.uid);
            setUserIsAdmin(isAdm);
            if (isAdm) {
                 const unsubscribe = getSubscriptionPlans((plans) => {
                    setPlans(plans);
                    setLoading(false);
                });
                return unsubscribe;
            } else {
                setLoading(false);
                return () => {};
            }
        };

        const unsubscribePromise = checkAdminAndFetchData();
        return () => {
             unsubscribePromise.then(unsub => unsub()).catch(err => console.error("Failed to unsubscribe", err));
        }
    }, [user, loadingAuth, router]);

    const handleOpenForm = (plan: SubscriptionPlan) => {
        setSelectedPlan(plan);
        setIsFormOpen(true);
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
        )
    }

    return (
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <div className="container mx-auto px-4 py-8">
                <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-12 gap-4">
                    <div>
                        <Button asChild variant="ghost" className="mb-4">
                            <Link href="/admin/dashboard">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                {c.backToDashboard}
                            </Link>
                        </Button>
                        <h1 className="text-4xl font-bold tracking-tight text-primary flex items-center gap-2"><CreditCard/> {c.title}</h1>
                        <p className="text-muted-foreground mt-2 text-lg max-w-2xl">{c.description}</p>
                    </div>
                </header>

                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[15%]">{c.name}</TableHead>
                                    <TableHead>{c.priceIdMonthly}</TableHead>
                                    <TableHead>{c.priceIdYearly}</TableHead>
                                    <TableHead>{c.stripeLinkMonthly}</TableHead>
                                    <TableHead>{c.stripeLinkYearly}</TableHead>
                                    <TableHead className="text-right w-[10%]">{c.actions}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {plans.length > 0 ? (
                                    plans.map(plan => (
                                        <TableRow key={plan.id}>
                                            <TableCell>
                                                <p className="font-semibold">{plan.name}</p>
                                            </TableCell>
                                            <TableCell><code className="text-xs">{plan.priceIds?.monthly || '-'}</code></TableCell>
                                            <TableCell><code className="text-xs">{plan.priceIds?.yearly || '-'}</code></TableCell>
                                            <TableCell><code className="text-xs truncate block max-w-xs">{plan.stripeLinks?.monthly || '-'}</code></TableCell>
                                            <TableCell><code className="text-xs truncate block max-w-xs">{plan.stripeLinks?.yearly || '-'}</code></TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="icon" onClick={() => handleOpenForm(plan)}><Edit className="h-4 w-4" /></Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-24 text-center">
                                            {c.noPlans}
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
            {selectedPlan && (
                 <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{c.editPlan}: {selectedPlan.name}</DialogTitle>
                        <DialogDescription>{c.formDescription}</DialogDescription>
                    </DialogHeader>
                    <StripeApiForm
                        plan={selectedPlan}
                        onFinished={() => setIsFormOpen(false)} 
                    />
                </DialogContent>
            )}
        </Dialog>
    );
}

    

    
