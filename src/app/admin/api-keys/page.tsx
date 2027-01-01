"use client"

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { isAdmin } from '@/lib/admin';
import { useLanguage } from '@/components/language-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ContentApiKeysManager } from '@/components/admin/content-api-keys-manager';

export default function AdminApiKeysPage() {
  const { language } = useLanguage();
  const router = useRouter();
  const [user, loadingAuth] = useAuthState(auth);
  const [userIsAdmin, setUserIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (loadingAuth) return;
    if (!user) {
      router.push('/login');
      return;
    }
    isAdmin(user.uid).then((ok) => {
      setUserIsAdmin(ok);
      setLoading(false);
    });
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
            <CardTitle>{language === 'en' ? 'Access Denied' : 'Zugriff verweigert'}</CardTitle>
            <CardDescription>
              {language === 'en'
                ? 'You do not have permission to access this page.'
                : 'Du hast keine Berechtigung, auf diese Seite zuzugreifen.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/">{language === 'en' ? 'Go to Homepage' : 'Zur Startseite'}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 max-w-6xl">
      <header className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            {language === 'en' ? 'Content API Keys' : 'Content-API-Schlüssel'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {language === 'en'
              ? 'Manage scoped API keys for Muse and external editorial workflows.'
              : 'Verwalte berechtigte API-Schlüssel für Muse und externe Redaktions-Workflows.'}
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/blog">
            {language === 'en' ? 'Open Editorial System' : 'Redaktionssystem öffnen'}
          </Link>
        </Button>
      </header>
      <ContentApiKeysManager />
    </div>
  );
}
