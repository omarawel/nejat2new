"use client"

import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { useLanguage } from "./language-provider";
import Link from "next/link";
import { Cookie } from "lucide-react";

const content = {
    de: {
        message: "Wir verwenden Cookies, um Ihr Erlebnis auf unserer Website zu verbessern. Durch die weitere Nutzung stimmen Sie der Verwendung von Cookies zu.",
        accept: "Akzeptieren",
        privacy: "Datenschutz"
    },
    en: {
        message: "We use cookies to enhance your experience on our site. By continuing to use our site, you agree to our use of cookies.",
        accept: "Accept",
        privacy: "Privacy Policy"
    }
}

export function CookieBanner() {
    const { language } = useLanguage();
    const c = content[language];
    const [showBanner, setShowBanner] = useState(false);

    useEffect(() => {
        try {
            const consent = localStorage.getItem("cookie_consent");
            if (!consent) {
                setShowBanner(true);
            }
        } catch {
            // Ignore storage restrictions in embedded iframes
        }
    }, []);

    const handleAccept = () => {
        try {
            localStorage.setItem("cookie_consent", "true");
        } catch {
            // Ignore storage restrictions in embedded iframes
        }
        setShowBanner(false);
    };

    if (!showBanner) {
        return null;
    }

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 p-4">
            <div className="container mx-auto">
                <div className="bg-background border rounded-lg p-4 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                         <Cookie className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                        <p className="text-sm text-muted-foreground">
                            {c.message}{" "}
                            <Link href="/privacy" className="underline hover:text-primary">
                                {c.privacy}
                            </Link>
                        </p>
                    </div>
                    <Button onClick={handleAccept} className="w-full sm:w-auto flex-shrink-0">
                        {c.accept}
                    </Button>
                </div>
            </div>
        </div>
    );
}
