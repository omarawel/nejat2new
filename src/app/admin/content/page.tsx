
"use client"

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, Edit, Plus, FileText, Layout, Home } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getAllPages, PageContent } from '@/lib/content';

const content = {
    de: {
        title: "Seiteninhalte verwalten (CMS)",
        description: "Bearbeite Texte, Services und FAQs für verschiedene Bereiche deiner Plattform.",
        backToDashboard: "Zurück zum Admin Dashboard",
        accessDenied: "Zugriff verweigert",
        noAccess: "Du hast keine Berechtigung, auf diese Seite zuzugreifen.",
        goHome: "Zur Startseite",
        loading: "Inhalte werden geladen...",
        noPages: "Keine weiteren Inhaltsseiten gefunden.",
        edit: "Bearbeiten",
        pageId: "Seiten-ID",
        lastUpdated: "Zuletzt aktualisiert",
        createNew: "Neuen Bereich anlegen",
        specialSections: "Spezielle Sektionen",
        homepageTitle: "Startseite (Hero & Mission)",
        homepageDesc: "Hier kannst du das Bild/Video und die Texte der Startseite verwalten."
    },
    en: {
        title: "Manage Site Content (CMS)",
        description: "Edit texts, services, and FAQs for various sections of your platform.",
        backToDashboard: "Back to Admin Dashboard",
        accessDenied: "Access Denied",
        noAccess: "You do not have permission to access this page.",
        goHome: "Go to Homepage",
        loading: "Loading content...",
        noPages: "No other content pages found.",
        edit: "Edit",
        pageId: "Page ID",
        lastUpdated: "Last Updated",
        createNew: "Create New Section",
        specialSections: "Special Sections",
        homepageTitle: "Homepage (Hero & Mission)",
        homepageDesc: "Manage the media and texts for your landing page mission section."
    }
};

export default function AdminContentListPage() {
    const { language } = useLanguage();
    const c = content[language];
    const router = useRouter();

    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    const [pages, setPages] = useState<{ id: string, data: PageContent }[]>([]);

    useEffect(() => {
        if (loadingAuth) return;
        if (!user) {
            router.push('/login');
            return;
        }

        const checkAdminAndFetch = async () => {
            const isAdm = await isAdmin(user.uid);
            setUserIsAdmin(isAdm);
            if (isAdm) {
                const data = await getAllPages();
                // Filter out homepage as it's shown as a special card
                setPages(data.filter(p => p.id !== 'homepage'));
            }
            setLoading(false);
        };
        checkAdminAndFetch();
    }, [user, loadingAuth, router]);

    if (loadingAuth || loading) {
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
        )
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-12 gap-4">
                <div>
                    <Button asChild variant="ghost" className="mb-4">
                        <Link href="/admin/dashboard">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {c.backToDashboard}
                        </Link>
                    </Button>
                    <h1 className="text-4xl font-bold tracking-tight text-primary flex items-center gap-2">
                       <Layout /> {c.title}
                    </h1>
                    <p className="text-muted-foreground mt-2 text-lg max-w-2xl">{c.description}</p>
                </div>
                <Button asChild>
                    <Link href="/admin/content-editor?pageId=new">
                        <Plus className="mr-2 h-4 w-4" />
                        {c.createNew}
                    </Link>
                </Button>
            </header>

            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Home className="text-primary"/> {c.specialSections}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                 <Card className="border-primary/40 bg-primary/5 hover:border-primary transition-colors">
                    <CardHeader>
                        <CardTitle>{c.homepageTitle}</CardTitle>
                        <CardDescription>{c.homepageDesc}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild className="w-full">
                            <Link href="/admin/content-editor?pageId=homepage">
                                <Edit className="mr-2 h-4 w-4" />
                                {c.edit}
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><FileText className="text-primary"/> {language === 'de' ? "Weitere Seiten" : "Other Pages"}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pages.length > 0 ? pages.map(page => (
                    <Card key={page.id} className="hover:border-primary/50 transition-colors">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                {page.id}
                            </CardTitle>
                            <CardDescription>
                                {page.data.de?.title || page.id}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs text-muted-foreground mb-4">
                                {c.lastUpdated}: {page.data.updatedAt?.toDate().toLocaleString() || '-'}
                            </p>
                            <Button asChild variant="secondary" className="w-full">
                                <Link href={`/admin/content-editor?pageId=${page.id}`}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    {c.edit}
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                )) : (
                    <div className="col-span-full text-center py-12 border-2 border-dashed rounded-lg">
                        <p className="text-muted-foreground">{c.noPages}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
