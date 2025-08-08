
"use client"

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, Shield } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getUsers, type UserProfile, manualUpdateUserSubscriptionPlan } from '@/lib/users';
import { getSubscriptionPlans, type SubscriptionPlan } from '@/lib/subscriptions';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ManageUserSubscriptionForm } from '@/components/admin/manage-user-subscription-form';
import { Switch } from '@/components/ui/switch';

const content = {
    de: {
        title: "Benutzerverwaltung",
        description: "Verwalte Benutzerrollen und Abonnements.",
        backToDashboard: "Zurück zum Admin Dashboard",
        accessDenied: "Zugriff verweigert",
        noAccess: "Du hast keine Berechtigung, auf diese Seite zuzugreifen.",
        goHome: "Zur Startseite",
        loading: "Benutzer werden geladen...",
        user: "Benutzer",
        email: "E-Mail",
        createdAt: "Registriert am",
        subscription: "Abonnement",
        actions: "Aktionen",
        manage: "Verwalten",
        noUsers: "Keine Benutzer gefunden.",
        noSubscription: "Kein Abo",
        manageSubscriptionTitle: "Abonnement verwalten für",
        formDescription: "Ändere den Plan, den Status oder das Ablaufdatum für diesen Benutzer.",
        proAccess: "Pro-Zugang",
        subscriptionUpdated: "Abonnement aktualisiert",
        errorUpdating: "Fehler beim Aktualisieren des Abonnements.",
        supporter: "Unterstützer",
        pro: "Pro",
        patron: "Patron"
    },
    en: {
        title: "User Management",
        description: "Manage user roles and subscriptions.",
        backToDashboard: "Back to Admin Dashboard",
        accessDenied: "Access Denied",
        noAccess: "You do not have permission to access this page.",
        goHome: "Go to Homepage",
        loading: "Loading users...",
        user: "User",
        email: "Email",
        createdAt: "Registered At",
        subscription: "Subscription",
        actions: "Actions",
        manage: "Manage",
        noUsers: "No users found.",
        noSubscription: "No Subscription",
        manageSubscriptionTitle: "Manage Subscription for",
        formDescription: "Change the plan, status, or expiration date for this user.",
        proAccess: "Pro Access",
        subscriptionUpdated: "Subscription Updated",
        errorUpdating: "Error updating subscription.",
        supporter: "Supporter",
        pro: "Pro",
        patron: "Patron"
    }
};

type PlanKey = 'supporter' | 'pro' | 'patron';

export default function AdminUsersPage() {
    const { language } = useLanguage();
    const c = content[language];
    const router = useRouter();
    const { toast } = useToast();

    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
    const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
    const [updatingUsers, setUpdatingUsers] = useState<string[]>([]);
    
    useEffect(() => {
        if (loadingAuth) {
            return;
        }
        if (!user) {
            router.push('/login');
            return;
        }

        const checkAdminAndFetchData = async () => {
            const isAdm = await isAdmin(user.uid);
            setUserIsAdmin(isAdm);
            if (isAdm) {
                const unsubUsers = getUsers(setUsers);
                const unsubPlans = getSubscriptionPlans(setPlans);
                setLoading(false);
                return () => {
                    unsubUsers();
                    unsubPlans();
                };
            } else {
                setLoading(false);
                return () => {}; // Return an empty unsubscribe function
            }
        };

        const unsubscribePromise = checkAdminAndFetchData();

        return () => {
            unsubscribePromise.then(unsub => unsub()).catch(err => console.error("Failed to unsubscribe", err));
        };
    }, [user, loadingAuth, router]);
    
    const handleTogglePlan = async (targetUser: UserProfile, plan: PlanKey) => {
        setUpdatingUsers(prev => [...prev, targetUser.id]);
        try {
            const currentPlan = targetUser.subscription?.planId;
            const currentStatus = targetUser.subscription?.status;
            
            // If the toggled plan is already active, turn it off. Otherwise, turn it on.
            const newPlan = (currentPlan === plan && currentStatus === 'active') ? null : plan;
            
            await manualUpdateUserSubscriptionPlan(targetUser.id, newPlan);
            toast({
                title: c.subscriptionUpdated
            });
        } catch(e) {
            console.error(e);
            toast({
                variant: 'destructive',
                title: "Error",
                description: c.errorUpdating
            })
        } finally {
            setUpdatingUsers(prev => prev.filter(id => id !== targetUser.id));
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
        <Dialog open={!!selectedUser} onOpenChange={(isOpen) => !isOpen && setSelectedUser(null)}>
            <div className="container mx-auto px-4 py-8">
                <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-12 gap-4">
                    <div>
                        <Button asChild variant="ghost" className="mb-4">
                            <Link href="/admin/dashboard">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                {c.backToDashboard}
                            </Link>
                        </Button>
                        <h1 className="text-4xl font-bold tracking-tight text-primary">
                        {c.title}
                        </h1>
                        <p className="text-muted-foreground mt-2 text-lg max-w-2xl">{c.description}</p>
                    </div>
                </header>

                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[25%]">{c.user}</TableHead>
                                    <TableHead className="w-[15%]">{c.createdAt}</TableHead>
                                    <TableHead className="w-[15%]">{c.subscription}</TableHead>
                                    <TableHead className="w-[10%] text-center">{c.supporter}</TableHead>
                                    <TableHead className="w-[10%] text-center">{c.pro}</TableHead>
                                    <TableHead className="w-[10%] text-center">{c.patron}</TableHead>
                                    <TableHead className="text-right w-[10%]">{c.actions}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.length > 0 ? (
                                    users.map(u => {
                                        const isPro = u.subscription?.planId === 'pro' && u.subscription?.status === 'active';
                                        const isSupporter = u.subscription?.planId === 'supporter' && u.subscription?.status === 'active';
                                        const isPatron = u.subscription?.planId === 'patron' && u.subscription?.status === 'active';
                                        
                                        return (
                                            <TableRow key={u.id}>
                                                <TableCell>
                                                    <div className="font-medium">{u.displayName}</div>
                                                    <div className="text-sm text-muted-foreground">{u.email}</div>
                                                </TableCell>
                                                <TableCell>
                                                    {format(u.createdAt.toDate(), 'PP', { locale: language === 'de' ? de : enUS })}
                                                </TableCell>
                                                <TableCell>
                                                    {u.subscription ? (
                                                        <Badge variant={u.subscription.status === 'active' ? 'default' : 'secondary'}>
                                                            {u.subscription.planId} ({u.subscription.status})
                                                        </Badge>
                                                    ) : (
                                                        <Badge variant="outline">{c.noSubscription}</Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Switch
                                                        checked={isSupporter}
                                                        onCheckedChange={() => handleTogglePlan(u, 'supporter')}
                                                        disabled={updatingUsers.includes(u.id)}
                                                    />
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Switch
                                                        checked={isPro}
                                                        onCheckedChange={() => handleTogglePlan(u, 'pro')}
                                                        disabled={updatingUsers.includes(u.id)}
                                                    />
                                                </TableCell>
                                                 <TableCell className="text-center">
                                                    <Switch
                                                        checked={isPatron}
                                                        onCheckedChange={() => handleTogglePlan(u, 'patron')}
                                                        disabled={updatingUsers.includes(u.id)}
                                                    />
                                                </TableCell>
                                                <TableCell className="text-right">
                                                <Button variant="outline" size="sm" onClick={() => setSelectedUser(u)}>{c.manage}</Button>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-24 text-center">
                                            {c.noUsers}
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
            
            <DialogContent className="sm:max-w-md">
                 {selectedUser && (
                    <>
                        <DialogHeader>
                            <DialogTitle>{c.manageSubscriptionTitle} {selectedUser.displayName}</DialogTitle>
                            <DialogDescription>{c.formDescription}</DialogDescription>
                        </DialogHeader>
                        <ManageUserSubscriptionForm 
                            user={selectedUser} 
                            plans={plans}
                            onFinished={() => setSelectedUser(null)} 
                        />
                    </>
                 )}
            </DialogContent>
        </Dialog>
    );
}
