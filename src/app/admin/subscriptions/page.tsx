
"use client"

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, PlusCircle, Trash2, Edit } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { getSubscriptionPlans, deleteSubscriptionPlan, type SubscriptionPlan } from '@/lib/subscriptions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { SubscriptionPlanForm } from '@/components/admin/subscription-plan-form';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const content = {
    de: {
        title: "Abonnement-Pläne verwalten",
        description: "Erstelle, bearbeite und verwalte die Abonnement-Pläne für deine Nutzer.",
        backToDashboard: "Zurück zum Admin Dashboard",
        accessDenied: "Zugriff verweigert",
        noAccess: "Du hast keine Berechtigung, auf diese Seite zuzugreifen.",
        goHome: "Zur Startseite",
        loading: "Pläne werden geladen...",
        addNewPlan: "Neuen Plan hinzufügen",
        editPlan: "Plan bearbeiten",
        formDescription: "Fülle die Details aus, um einen neuen Plan zu erstellen oder einen bestehenden zu bearbeiten.",
        confirmDeleteTitle: "Bist du sicher?",
        confirmDeleteDesc: "Diese Aktion kann nicht rückgängig gemacht werden. Dadurch wird der Plan dauerhaft gelöscht.",
        cancel: "Abbrechen",
        confirm: "Bestätigen",
        planDeleted: "Plan gelöscht.",
        errorDeleting: "Fehler beim Löschen des Plans.",
        active: "Aktiv",
        inactive: "Inaktiv",
        price: "Preis",
        priceIdMonthly: "Stripe Preis-ID (Monatlich)",
        priceIdYearly: "Stripe Preis-ID (Jährlich)",
        stripeLinkMonthly: "Stripe Payment Link (Monatlich)",
        stripeLinkYearly: "Stripe Payment Link (Jährlich)",
        features: "Features",
    },
    en: {
        title: "Manage Subscription Plans",
        description: "Create, edit, and manage subscription plans for your users.",
        backToDashboard: "Back to Admin Dashboard",
        accessDenied: "Access Denied",
        noAccess: "You do not have permission to access this page.",
        goHome: "Go to Homepage",
        loading: "Loading plans...",
        addNewPlan: "Add New Plan",
        editPlan: "Edit Plan",
        formDescription: "Fill in the details to create a new plan or edit an existing one.",
        confirmDeleteTitle: "Are you sure?",
        confirmDeleteDesc: "This action cannot be undone. This will permanently delete the plan.",
        cancel: "Cancel",
        confirm: "Confirm",
        planDeleted: "Plan deleted.",
        errorDeleting: "Error deleting plan.",
        active: "Active",
        inactive: "Inactive",
        price: "Price",
        priceIdMonthly: "Stripe Price ID (Monthly)",
        priceIdYearly: "Stripe Price ID (Yearly)",
        stripeLinkMonthly: "Stripe Payment Link (Monthly)",
        stripeLinkYearly: "Stripe Payment Link (Yearly)",
        features: "Features",
    }
};

const PlanDetailCard = ({ plan, onEdit, onDelete }: { plan: SubscriptionPlan, onEdit: () => void, onDelete: () => void }) => {
    const { language } = useLanguage();
    const c = content[language];

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex justify-between items-center">
                    {plan.name}
                    <Badge variant={plan.active ? 'default' : 'secondary'}>{plan.active ? c.active : c.inactive}</Badge>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-1">
                    <Label>{c.description}</Label>
                    <p className="text-sm text-muted-foreground p-2 border rounded-md min-h-10">{plan.description}</p>
                </div>
                 <div className="space-y-1">
                    <Label>{c.price}</Label>
                    <p className="text-sm p-2 border rounded-md">{plan.price}</p>
                </div>
                 <div className="space-y-1">
                    <Label>{c.priceIdMonthly}</Label>
                    <p className="text-sm p-2 border rounded-md">{plan.priceIds?.monthly || "N/A"}</p>
                </div>
                 <div className="space-y-1">
                    <Label>{c.priceIdYearly}</Label>
                    <p className="text-sm p-2 border rounded-md">{plan.priceIds?.yearly || "N/A"}</p>
                </div>
                <div className="space-y-1">
                    <Label>{c.stripeLinkMonthly}</Label>
                    <p className="text-sm p-2 border rounded-md break-all">{plan.stripeLinks?.monthly || "N/A"}</p>
                </div>
                <div className="space-y-1">
                    <Label>{c.stripeLinkYearly}</Label>
                    <p className="text-sm p-2 border rounded-md break-all">{plan.stripeLinks?.yearly || "N/A"}</p>
                </div>
                <div className="space-y-1">
                     <Label>{c.features}</Label>
                     <ul className="space-y-2 border rounded-md p-2">
                        {plan.features.map((feature, i) => (
                            <li key={i} className="flex items-center justify-between text-sm p-1 bg-muted/50 rounded-md">
                               <span>{feature}</span>
                               <Button variant="ghost" size="icon" className="h-6 w-6"><Trash2 className="h-4 w-4 text-destructive/50 hover:text-destructive" /></Button>
                            </li>
                        ))}
                    </ul>
                </div>
            </CardContent>
             <CardFooter className="flex justify-end gap-2">
                <Button variant="outline" onClick={onEdit}><Edit className="mr-2 h-4 w-4" />{c.editPlan}</Button>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive"><Trash2 className="mr-2 h-4 w-4" />Löschen</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>{c.confirmDeleteTitle}</AlertDialogTitle>
                            <AlertDialogDescription>{c.confirmDeleteDesc}</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>{c.cancel}</AlertDialogCancel>
                            <AlertDialogAction onClick={onDelete}>{c.confirm}</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </CardFooter>
        </Card>
    );
}

export default function AdminSubscriptionsPage() {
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

        isAdmin(user.uid).then(isAdm => {
            setUserIsAdmin(isAdm);
            if (isAdm) {
                 const unsubscribe = getSubscriptionPlans((plans) => {
                    setPlans(plans);
                    setLoading(false);
                });
                return () => unsubscribe();
            } else {
                setLoading(false);
            }
        });
    }, [user, loadingAuth, router]);
    
    const handleOpenForm = (plan: SubscriptionPlan | null = null) => {
        setSelectedPlan(plan);
        setIsFormOpen(true);
    };

    const handleDelete = async (planId: string) => {
        try {
            await deleteSubscriptionPlan(planId);
            toast({ title: c.planDeleted });
        } catch(e) {
            console.error(e);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: c.errorDeleting
            })
        }
    }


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
                        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
                        <p className="text-muted-foreground mt-2 text-lg max-w-2xl">{c.description}</p>
                    </div>
                     <Button onClick={() => handleOpenForm()}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        {c.addNewPlan}
                    </Button>
                </header>
                
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {plans.map(plan => (
                        <PlanDetailCard 
                            key={plan.id} 
                            plan={plan}
                            onEdit={() => handleOpenForm(plan)}
                            onDelete={() => handleDelete(plan.id)}
                        />
                    ))}
                 </div>
            </div>
             <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{selectedPlan ? c.editPlan : c.addNewPlan}</DialogTitle>
                    <DialogDescription>{c.formDescription}</DialogDescription>
                </DialogHeader>
                 <ScrollArea className="max-h-[80vh]">
                    <div className="pr-6">
                        <SubscriptionPlanForm 
                            plan={selectedPlan} 
                            onFinished={() => setIsFormOpen(false)} 
                        />
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
