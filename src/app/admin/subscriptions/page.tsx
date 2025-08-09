
"use client"

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, PlusCircle, Edit, Trash2 } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getSubscriptionPlans, updateSubscriptionPlan, deleteSubscriptionPlan, type SubscriptionPlan } from '@/lib/subscriptions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { SubscriptionPlanForm } from '@/components/admin/subscription-plan-form';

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
        noPlans: "Noch keine Pläne erstellt. Füge einen neuen hinzu, um zu beginnen.",
        confirmDeleteTitle: "Bist du sicher?",
        confirmDeleteDesc: "Diese Aktion kann nicht rückgängig gemacht werden. Dadurch wird der Plan dauerhaft gelöscht.",
        cancel: "Abbrechen",
        confirm: "Bestätigen",
        planDeleted: "Plan gelöscht",
        errorDeleting: "Fehler beim Löschen des Plans.",
        active: "Aktiv",
        inactive: "Inaktiv",
    },
    en: {
        title: "Manage Subscription Plans",
        description: "Create, edit, and manage the subscription plans for your users.",
        backToDashboard: "Back to Admin Dashboard",
        accessDenied: "Access Denied",
        noAccess: "You do not have permission to access this page.",
        goHome: "Go to Homepage",
        loading: "Loading plans...",
        addNewPlan: "Add New Plan",
        editPlan: "Edit Plan",
        noPlans: "No plans created yet. Add a new one to get started.",
        confirmDeleteTitle: "Are you sure?",
        confirmDeleteDesc: "This action cannot be undone. This will permanently delete the subscription plan.",
        cancel: "Cancel",
        confirm: "Confirm",
        planDeleted: "Plan deleted.",
        errorDeleting: "Error deleting plan.",
        active: "Active",
        inactive: "Inactive",
    }
};

export default function SubscriptionManagementPage() {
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

        let unsubscribe = () => {};

        const checkAdminAndFetchData = async () => {
            const isAdm = await isAdmin(user.uid);
            setUserIsAdmin(isAdm);
            if (isAdm) {
                 unsubscribe = getSubscriptionPlans((plans) => {
                    setPlans(plans);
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

    const handleDelete = async (planId: string) => {
        try {
            await deleteSubscriptionPlan(planId);
            toast({ title: c.planDeleted });
        } catch(e) {
            console.error(e);
            toast({ variant: 'destructive', title: 'Error', description: c.errorDeleting })
        }
    }

    const handleOpenForm = (plan: SubscriptionPlan | null = null) => {
        setSelectedPlan(plan);
        setIsFormOpen(true);
    };
    
    const handleToggleActive = async (plan: SubscriptionPlan) => {
        try {
            await updateSubscriptionPlan(plan.id, { active: !plan.active });
        } catch (e) {
            console.error("Failed to toggle plan state", e);
             toast({ variant: 'destructive', title: 'Error', description: "Could not update plan status." })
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

                <div className="space-y-4">
                {plans.length > 0 ? (
                    plans.map(plan => (
                        <Card key={plan.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 gap-4">
                            <div className="flex-grow">
                                <h3 className="text-lg font-semibold">{plan.name} ({plan.price})</h3>
                                <p className="text-sm text-muted-foreground">{plan.description}</p>
                            </div>
                            <div className="flex items-center gap-4 self-end sm:self-center">
                                 <div className="flex items-center space-x-2">
                                    <Switch
                                        id={`active-${plan.id}`}
                                        checked={plan.active}
                                        onCheckedChange={() => handleToggleActive(plan)}
                                    />
                                    <label htmlFor={`active-${plan.id}`}>{plan.active ? c.active : c.inactive}</label>
                                </div>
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
                            </div>
                        </Card>
                    ))
                ) : (
                    <div className="text-center text-muted-foreground py-12">
                        {c.noPlans}
                    </div>
                )}
                </div>

            </div>
             <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{selectedPlan ? c.editPlan : c.addNewPlan}</DialogTitle>
                </DialogHeader>
                <div className="max-h-[80vh] overflow-y-auto p-1">
                   <SubscriptionPlanForm plan={selectedPlan} onFinished={() => setIsFormOpen(false)} />
                </div>
            </DialogContent>
        </Dialog>
    );
}
