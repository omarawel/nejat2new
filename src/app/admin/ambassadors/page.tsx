
"use client"

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, XCircle, Mail } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin, approveAmbassador, rejectAmbassador } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { collection, onSnapshot, query, orderBy, where, Timestamp } from 'firebase/firestore';

interface AmbassadorApplication {
    id: string;
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
    why: string;
    socials: Record<string, string>;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: Timestamp;
}

const content = {
    de: {
        title: "Ambassador-Bewerbungen",
        description: "Überprüfe und verwalte die Bewerbungen für dein Ambassador-Programm.",
        backToDashboard: "Zurück zum Admin Dashboard",
        accessDenied: "Zugriff verweigert",
        noAccess: "Du hast keine Berechtigung, auf diese Seite zuzugreifen.",
        goHome: "Zur Startseite",
        loading: "Bewerbungen werden geladen...",
        applicant: "Bewerber",
        date: "Datum",
        status: "Status",
        actions: "Aktionen",
        noSubmissions: "Keine Bewerbungen gefunden.",
        pending: "Ausstehend",
        approved: "Genehmigt",
        rejected: "Abgelehnt",
        approve: "Genehmigen",
        reject: "Ablehnen",
        approvedSuccess: "Ambassador genehmigt!",
        rejectedSuccess: "Bewerbung abgelehnt.",
        error: "Fehler bei der Verarbeitung der Bewerbung."
    },
    en: {
        title: "Ambassador Applications",
        description: "Review and manage applications for your ambassador program.",
        backToDashboard: "Back to Admin Dashboard",
        accessDenied: "Access Denied",
        noAccess: "You do not have permission to access this page.",
        goHome: "Go to Homepage",
        loading: "Loading applications...",
        applicant: "Applicant",
        date: "Date",
        status: "Status",
        actions: "Actions",
        noSubmissions: "No applications found.",
        pending: "Pending",
        approved: "Approved",
        rejected: "Rejected",
        approve: "Approve",
        reject: "Reject",
        approvedSuccess: "Ambassador approved!",
        rejectedSuccess: "Application rejected.",
        error: "Error processing application."
    }
};

export default function AdminAmbassadorsPage() {
    const { language } = useLanguage();
    const c = content[language];
    const router = useRouter();
    const { toast } = useToast();

    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    const [applications, setApplications] = useState<AmbassadorApplication[]>([]);
    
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
                 const appsRef = collection(db, "ambassadorApplications");
                 const q = query(appsRef, orderBy("createdAt", "desc"));
                 unsubscribe = onSnapshot(q, (snapshot) => {
                     const apps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AmbassadorApplication));
                     setApplications(apps);
                     setLoading(false);
                 }, (err) => {
                     console.error("Error fetching applications:", err);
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

    const notifyDecision = async (
        applicationId: string,
        status: 'approved' | 'rejected',
        referralCode?: string | null
    ) => {
        if (!user) return;
        try {
            const idToken = await user.getIdToken();
            void fetch('/api/mail/trigger', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${idToken}`,
                },
                body: JSON.stringify({
                    event: 'ambassador_decision',
                    applicationId,
                    status,
                    referralCode: referralCode ?? null,
                    language: language === 'de' ? 'de' : 'en',
                }),
            }).catch(() => {});
        } catch {
            // Best-effort notification
        }
    };

    const handleApprove = async (app: AmbassadorApplication) => {
        try {
            const res = await approveAmbassador(app.id, app.userId);
            void notifyDecision(app.id, 'approved', res?.referralCode ?? null);
            toast({ title: c.approvedSuccess });
        } catch(e) {
            console.error(e);
            toast({ variant: 'destructive', title: "Error", description: c.error });
        }
    }
    
    const handleReject = async (app: AmbassadorApplication) => {
        try {
            await rejectAmbassador(app.id);
            void notifyDecision(app.id, 'rejected', null);
            toast({ title: c.rejectedSuccess });
        } catch(e) {
            console.error(e);
            toast({ variant: 'destructive', title: "Error", description: c.error });
        }
    }


    if (loadingAuth || loading) {
        return <div className="flex-grow flex items-center justify-center p-4"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
    }

    if (!userIsAdmin) {
         return <div className="flex-grow flex flex-col items-center justify-center p-4 text-center"><Card className="max-w-md"><CardHeader><CardTitle>{c.accessDenied}</CardTitle><CardDescription>{c.noAccess}</CardDescription></CardHeader><CardContent><Button asChild><Link href="/">{c.goHome}</Link></Button></CardContent></Card></div>;
    }

    return (
        <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10">
            <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 sm:mb-6 gap-4">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
                    <p className="text-muted-foreground mt-2 text-lg max-w-2xl">{c.description}</p>
                </div>
            </header>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{c.applicant}</TableHead>
                                <TableHead>{c.date}</TableHead>
                                <TableHead>{c.status}</TableHead>
                                <TableHead className="text-right">{c.actions}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {applications.length > 0 ? (
                                applications.map(app => (
                                    <TableRow key={app.id}>
                                        <TableCell>
                                            <div className="font-medium">{app.firstName} {app.lastName}</div>
                                            <div className="text-sm text-muted-foreground">{app.email}</div>
                                        </TableCell>
                                        <TableCell>{format(app.createdAt.toDate(), 'PP', { locale: language === 'de' ? de : enUS })}</TableCell>
                                        <TableCell>
                                            <Badge variant={app.status === 'approved' ? 'default' : app.status === 'rejected' ? 'destructive' : 'secondary'}>
                                                {app.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right space-x-1">
                                            {app.status === 'pending' && (
                                                <>
                                                 <Button variant="ghost" size="icon" onClick={() => handleApprove(app)}><CheckCircle className="h-4 w-4 text-green-500"/></Button>
                                                 <Button variant="ghost" size="icon" onClick={() => handleReject(app)}><XCircle className="h-4 w-4 text-destructive"/></Button>
                                                </>
                                            )}
                                            {/* Can add a view button later to see full application */}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">{c.noSubmissions}</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
