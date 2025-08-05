
"use client"

import { Loader2, Sparkles } from "lucide-react";
import { useLanguage } from "./language-provider";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import Link from "next/link";
import React from "react";

const content = {
    de: {
        proFeature: "Pro-Funktion",
        proFeatureDescription: "Diese Funktion ist für Pro-Abonnenten verfügbar.",
        upgradeButton: "Jetzt upgraden",
        loginRequired: "Anmeldung erforderlich",
        loginToUse: "Bitte melde dich an, um diese Funktion zu nutzen.",
        loginButton: "Anmelden",
    },
    en: {
        proFeature: "Pro Feature",
        proFeatureDescription: "This feature is available for Pro subscribers.",
        upgradeButton: "Upgrade Now",
        loginRequired: "Login Required",
        loginToUse: "Please log in to use this feature.",
        loginButton: "Login",
    }
};

interface FeatureGateProps {
    loading: boolean;
    hasAccess: boolean;
    isLoggedIn: boolean;
    children: React.ReactNode;
}

export function FeatureGate({ loading, hasAccess, isLoggedIn, children }: FeatureGateProps) {
    const { language } = useLanguage();
    const c = content[language];

    if (loading) {
        return (
            <div className="flex-grow flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (!isLoggedIn) {
        return (
            <div className="container mx-auto px-4 py-8 flex-grow flex items-center justify-center">
                <Card className="max-w-md text-center">
                    <CardHeader>
                        <CardTitle>{c.loginRequired}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <p className="text-muted-foreground">{c.loginToUse}</p>
                        <Button asChild>
                            <Link href="/login">{c.loginButton}</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }
    
    if (!hasAccess) {
        return (
             <div className="container mx-auto px-4 py-8 flex-grow flex items-center justify-center">
                <Card className="max-w-md text-center">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-center gap-2">
                            <Sparkles className="text-primary" />
                            {c.proFeature}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <p className="text-muted-foreground">{c.proFeatureDescription}</p>
                        <Button asChild>
                            <Link href="/subscribe">{c.upgradeButton}</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return <>{children}</>;
}
