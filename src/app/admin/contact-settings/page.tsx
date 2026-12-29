"use client";

import { useEffect, useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { auth } from "@/lib/firebase";
import { isAdmin } from "@/lib/admin";
import { useLanguage } from "@/components/language-provider";
import { ContactSettingsForm } from "@/components/admin/contact-settings-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const copy = {
  de: {
    back: "Zurück zum Admin Dashboard",
    title: "Kontaktadresse & Social Media",
    subtitle:
      "Bearbeite Geschäftsadresse (deutsches Format), E-Mail, Telefon und alle 10 Social-Media-Kanäle zentral für die gesamte Plattform.",
    accessDenied: "Zugriff verweigert",
    noAccess: "Du hast keine Berechtigung, auf diese Seite zuzugreifen.",
    goHome: "Zur Startseite",
  },
  en: {
    back: "Back to Admin Dashboard",
    title: "Contact Address & Social Media",
    subtitle:
      "Edit business address (German postal format), email, phone, and all 10 social media channels centrally for the entire platform.",
    accessDenied: "Access Denied",
    noAccess: "You do not have permission to access this page.",
    goHome: "Go to Homepage",
  },
};

export default function AdminContactSettingsPage() {
  const { language } = useLanguage();
  const c = copy[language === "de" ? "de" : "en"];
  const router = useRouter();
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
    <div className="container mx-auto px-4 py-8 max-w-5xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-3 -ml-2">
          <Link href="/admin/dashboard">
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            {c.back}
          </Link>
        </Button>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-muted-foreground mt-2 text-base sm:text-lg max-w-3xl">{c.subtitle}</p>
      </div>

      <ContactSettingsForm />
    </div>
  );
}
