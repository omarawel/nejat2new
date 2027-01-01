"use client";

import { useEffect, useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { auth } from "@/lib/firebase";
import { isAdmin } from "@/lib/admin";
import { useLanguage } from "@/components/language-provider";
import { TriggerEmailTestPanel } from "@/components/admin/trigger-email-test-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const copy = {
  de: {
    title: "Trigger Email from Firestore Test",
    subtitle: "Vollständige Diagnose und Versandprüfung über contact@nejatpro.com.",
    accessDenied: "Zugriff verweigert",
    noAccess: "Du hast keine Berechtigung, auf diese Seite zuzugreifen.",
    goHome: "Zur Startseite",
  },
  en: {
    title: "Trigger Email from Firestore Test",
    subtitle: "Full diagnostic and delivery check via contact@nejatpro.com.",
    accessDenied: "Access Denied",
    noAccess: "You do not have permission to access this page.",
    goHome: "Go to Homepage",
  },
};

export default function EmailTestPage() {
  const router = useRouter();
  const { language } = useLanguage();
  const c = copy[language === "de" ? "de" : "en"];
  const [user, loadingAuth] = useAuthState(auth);
  const [userIsAdmin, setUserIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (loadingAuth) return;
    if (!user) {
      router.push("/login");
      return;
    }
    let cancelled = false;
    isAdmin(user.uid).then((ok) => {
      if (!cancelled) setUserIsAdmin(ok);
    });
    return () => {
      cancelled = true;
    };
  }, [user, loadingAuth, router]);

  if (loadingAuth || userIsAdmin === null) {
    return (
      <div className="flex-grow flex items-center justify-center p-4 min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!userIsAdmin) {
    return (
      <div className="flex-grow flex items-center justify-center p-4 text-center">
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
    );
  }

  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-muted-foreground mt-1">{c.subtitle}</p>
      </div>

      <TriggerEmailTestPanel />
    </div>
  );
}
