
"use client"

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, Save } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { KhutbahForm } from '@/components/admin/khutbah-form';
import { getWeeklyKhutbahOnce, Khutbah } from '@/lib/khutbah';

const content = {
    de: {
        title: "Khutbah der Woche verwalten",
        description: "Bearbeite hier die wöchentliche Ansprache. Die Änderungen sind sofort live.",
        backToDashboard: "Zurück zum Admin Dashboard",
        accessDenied: "Zugriff verweigert",
        noAccess: "Du hast keine Berechtigung, auf diese Seite zuzugreifen.",
        goHome: "Zur Startseite",
        loading: "Lade aktuelle Khutbah...",
    },
    en: {
        title: "Manage Khutbah of the Week",
        description: "Edit the weekly sermon here. Changes will be live immediately.",
        backToDashboard: "Back to Admin Dashboard",
        accessDenied: "Access Denied",
        noAccess: "You do not have permission to access this page.",
        goHome: "Go to Homepage",
        loading: "Loading current Khutbah...",
    }
};

export default function AdminKhutbahPage() {
    const { language } = useLanguage();
    const c = content[language];
    const router = useRouter();

    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState(false);
    const [loadingData, setLoadingData] = useState(true);
    const [khutbah, setKhutbah] = useState<Khutbah | null>(null);
    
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
                try {
                    const data = await getWeeklyKhutbahOnce();
                    setKhutbah(data);
                } catch(e) {
                    console.error("Failed to fetch khutbah", e);
                } finally {
                    setLoadingData(false);
                }
            } else {
                setLoadingData(false);
            }
        };

        checkAdminAndFetchData();
    }, [user, loadingAuth, router]);


    if (loadingAuth || loadingData) {
        return <div className="flex-grow flex items-center justify-center p-4"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
    }

    if (!userIsAdmin) {
         return (
            <div className="flex-grow flex flex-col items-center justify-center p-4 text-center">
                <Card className="max-w-md">
                    <CardHeader><CardTitle>{c.accessDenied}</CardTitle><CardDescription>{c.noAccess}</CardDescription></CardHeader>
                    <CardContent><Button asChild><Link href="/">{c.goHome}</Link></Button></CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-12 gap-4">
                <div>
                    <Button asChild variant="ghost" className="mb-4"><Link href="/admin/dashboard"><ArrowLeft className="mr-2 h-4 w-4" />{c.backToDashboard}</Link></Button>
                    <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
                    <p className="text-muted-foreground mt-2 text-lg max-w-2xl">{c.description}</p>
                </div>
            </header>
            <Card className="max-w-2xl mx-auto">
                <CardContent className="pt-6">
                    <KhutbahForm currentKhutbah={khutbah} />
                </CardContent>
            </Card>
        </div>
    );
}
