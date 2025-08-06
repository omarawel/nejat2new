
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';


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
        priceIds: "Preis-IDs (M/J)",
        stripeLinks: "Zahlungslinks (M/J)",
        features: "Features",
        actions: "Aktionen",
        plan: "Plan",
        noPlans: "Keine Pläne erstellt. Füge einen neuen hinzu.",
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
        priceIds: "Price IDs (M/Y)",
        stripeLinks: "Payment Links (M/Y)",
        features: "Features",
        actions: "Actions",
        plan: "Plan",
        noPlans: "No plans created yet. Add a new one.",
    }
};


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
                
                <Card>
                    <CardContent className="p-0">
                       <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[15%]">{c.plan}</TableHead>
                                    <TableHead className="w-[10%]">{c.price}</TableHead>
                                    <TableHead className="w-[20%]">{c.priceIds}</TableHead>
                                    <TableHead className="w-[20%]">{c.stripeLinks}</TableHead>
                                    <TableHead className="w-[20%]">{c.features}</TableHead>
                                    <TableHead className="text-right w-[15%]">{c.actions}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {plans.length > 0 ? (
                                    plans.map(plan => (
                                        <TableRow key={plan.id}>
                                            <TableCell>
                                                <div className="font-semibold">{plan.name}</div>
                                                <Badge variant={plan.active ? 'default' : 'secondary'}>{plan.active ? c.active : c.inactive}</Badge>
                                            </TableCell>
                                            <TableCell>{plan.price}</TableCell>
                                            <TableCell>
                                                <div className="text-xs">
                                                    <p>M: {plan.priceIds?.monthly || 'N/A'}</p>
                                                    <p>Y: {plan.priceIds?.yearly || 'N/A'}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="text-xs break-all">
                                                    <p>M: {plan.stripeLinks?.monthly || 'N/A'}</p>
                                                    <p>Y: {plan.stripeLinks?.yearly || 'N/A'}</p>
                                                </div>
                                            </TableCell>
                                             <TableCell>
                                                <ul className="text-xs list-disc list-inside">
                                                    {plan.features.slice(0, 3).map((f, i) => <li key={i} className="truncate">{f}</li>)}
                                                    {plan.features.length > 3 && <li>...</li>}
                                                </ul>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="icon" onClick={() => handleOpenForm(plan)}><Edit className="h-4 w-4" /></Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>{c.confirmDeleteTitle}</AlertDialogTitle>
                                                            <AlertDialogDescription>{c.confirmDeleteDesc}</AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>{c.cancel}</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleDelete(plan.id)}>{c.confirm}</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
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
             <DialogContent className="sm:max-w-lg">
                 <div>
                    <DialogHeader>
                        <DialogTitle>{selectedPlan ? c.editPlan : c.addNewPlan}</DialogTitle>
                        <DialogDescription>{c.formDescription}</DialogDescription>
                    </DialogHeader>
                    <ScrollArea className="max-h-[80vh] mt-4">
                        <div className="pr-6">
                            <SubscriptionPlanForm 
                                plan={selectedPlan}
                                onFinished={() => setIsFormOpen(false)} 
                            />
                        </div>
                    </ScrollArea>
                 </div>
            </DialogContent>
        </Dialog>
    );
}

