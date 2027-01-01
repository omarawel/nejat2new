
"use client"

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter, useSearchParams } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, Globe, MapPin } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { isAdmin } from '@/lib/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ApiKeysForm } from '@/components/admin/api-keys-form';
import { GeneralSettingsForm } from '@/components/admin/general-settings-form';
import { ContentApiKeysManager } from '@/components/admin/content-api-keys-manager';
import { ContactSettingsForm } from '@/components/admin/contact-settings-form';

const content = {
    de: {
        title: "Systemeinstellungen",
        description: "Verwalte hier zentrale Konfigurationen wie API-Schlüssel und Website-Icons.",
        backToDashboard: "Zurück zum Admin Dashboard",
        accessDenied: "Zugriff verweigert",
        noAccess: "Du hast keine Berechtigung, auf diese Seite zuzugreifen.",
        goHome: "Zur Startseite",
        loading: "Lade Einstellungen...",
        apiKeys: "API Schlüssel",
        contentApiKeys: "Content API Keys",
        siteSettings: "Website-Einstellungen",
        contactSocial: "Kontakt & Social Media",
    },
    en: {
        title: "System Settings",
        description: "Manage central configurations like API keys and website icons here.",
        backToDashboard: "Back to Admin Dashboard",
        accessDenied: "Access Denied",
        noAccess: "You do not have permission to access this page.",
        goHome: "Go to Homepage",
        loading: "Loading settings...",
        apiKeys: "API Keys",
        contentApiKeys: "Content API Keys",
        siteSettings: "Site Settings",
        contactSocial: "Contact & Social Media",
    }
};

export default function SystemSettingsPage() {
    const { language } = useLanguage();
    const c = content[language];
    const router = useRouter();
    const searchParams = useSearchParams();
    const requestedTab = searchParams.get('tab');
    const validTabs = ['content_api_keys', 'api_keys', 'site_settings', 'contact_social'];
    const initialTab = requestedTab && validTabs.includes(requestedTab) ? requestedTab : 'content_api_keys';

    const [user, loadingAuth] = useAuthState(auth);
    const [userIsAdmin, setUserIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        if (loadingAuth) return;
        if (!user) {
            router.push('/login');
            return;
        }

        const checkAdmin = async () => {
            const isAdm = await isAdmin(user.uid);
            setUserIsAdmin(isAdm);
            setLoading(false);
        };
        
        checkAdmin();

    }, [user, loadingAuth, router]);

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
        <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10">
            <header className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 sm:mb-6 gap-4">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight text-primary">
                       {c.title}
                    </h1>
                    <p className="text-muted-foreground mt-2 text-lg max-w-2xl">{c.description}</p>
                </div>
            </header>

             <Tabs defaultValue={initialTab} className="w-full">
                <TabsList className="flex-wrap h-auto">
                    <TabsTrigger value="content_api_keys">{c.contentApiKeys}</TabsTrigger>
                    <TabsTrigger value="api_keys">{c.apiKeys}</TabsTrigger>
                    <TabsTrigger value="site_settings" className="flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        {c.siteSettings}
                    </TabsTrigger>
                    <TabsTrigger value="contact_social" className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {c.contactSocial}
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="content_api_keys" className="mt-6">
                   <ContentApiKeysManager />
                </TabsContent>
                <TabsContent value="api_keys" className="mt-6">
                   <ApiKeysForm />
                </TabsContent>
                <TabsContent value="site_settings" className="mt-6">
                    <GeneralSettingsForm />
                </TabsContent>
                <TabsContent value="contact_social" className="mt-6">
                    <ContactSettingsForm />
                </TabsContent>
            </Tabs>
        </div>
    );
}
