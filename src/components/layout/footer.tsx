
"use client"

import Link from "next/link";
import { useLanguage } from "../language-provider";
import { useContactSettings } from "../contact-settings-provider";
import { SocialBrandIcon, SocialLinksRow } from "../social-icons";
import {
  formatGermanAddressLines,
  getActiveSocialLinks,
  isSafeHttpUrl,
  normalizePhoneHref,
  resolvePlatformIdFromLegacyIcon,
} from "@/lib/contact-settings";
import { useEffect, useState, useRef } from "react";
import { getFooterContentOnce, type FooterContent } from "@/lib/footer";
import { Button } from "../ui/button";
import { NejatLogo } from "@/components/nejat-logo";
import { Share2, Download, MapPin, Mail, Phone } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import QRCode from "qrcode.react";
import { Input } from "../ui/input";
import { useToast } from "@/hooks/use-toast";

const staticContent = {
    de: {
        description: "Erkunde eine umfassende Suite von Tools für deine spirituelle Reise: Koran- und Hadith-Sammlungen, ein Auswendiglernen-Werkzeug, einen Zakat-Rechner und KI-gestützte Funktionen wie einen Dua-Generator und einen Gelehrten, der deine Fragen beantwortet.",
        company: "Unternehmen",
        about: "Über uns",
        contact: "Kontakt",
        support: "Unterstützung",
        legal: "Rechtliches",
        terms: "AGB",
        privacy: "Datenschutz",
        imprint: "Impressum",
        followUs: "Folge uns",
        copyright: `© ${new Date().getFullYear()} Nejat Pro. Alle Rechte vorbehalten.`,
        blog: "Blog",
        ambassador: "Ambassador",
        share: "Teilen",
        shareTitle: "Diese Seite teilen",
        shareDescription: "Scanne den QR-Code oder kopiere den Link unten.",
        copy: "Kopieren",
        copied: "Link kopiert!",
        download: "Download"
    },
    en: {
        description: "Explore a comprehensive suite of tools for your spiritual journey: Quran and Hadith collections, a memorization tool, a Zakat calculator, and AI-powered features like a Dua generator and a scholar to answer your questions.",
        company: "Company",
        about: "About Us",
        contact: "Contact",
        support: "Support",
        legal: "Legal",
        terms: "Terms",
        privacy: "Privacy",
        imprint: "Imprint",
        followUs: "Follow Us",
        copyright: `© ${new Date().getFullYear()} Nejat Pro. All rights reserved.`,
        blog: "Blog",
        ambassador: "Ambassador",
        share: "Share",
        shareTitle: "Share this Page",
        shareDescription: "Scan the QR code or copy the link below.",
        copy: "Copy",
        copied: "Copied!",
        download: "Download"
    }
}

// Icon resolution handled by SocialBrandIcon & resolvePlatformIdFromLegacyIcon

const ShareDialog = ({ c }: { c: typeof staticContent['de'] }) => {
    const [currentUrl, setCurrentUrl] = useState("");
    const { toast } = useToast();
    const qrCodeRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setCurrentUrl(window.location.href);
    }, []);

    const copyToClipboard = () => {
        if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(currentUrl)
                .then(() => {
                    toast({ description: c.copied });
                })
                .catch(() => {
                    // Clipboard API may be blocked in embedded iframes
                });
        }
    };

    const handleDownload = () => {
        const canvas = qrCodeRef.current?.querySelector('canvas');
        if (canvas) {
            const pngUrl = canvas
                .toDataURL("image/png")
                .replace("image/png", "image/octet-stream");
            const downloadLink = document.createElement("a");
            downloadLink.href = pngUrl;
            downloadLink.download = "nejat-pro-share.png";
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
        }
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <Share2 className="mr-2 h-4 w-4" />
                    <span>{c.share}</span>
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{c.shareTitle}</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col items-center gap-4 py-4">
                    <div ref={qrCodeRef} className="p-2 border rounded-md bg-white">
                         <div className="p-2 bg-gradient-to-b from-gray-100 to-gray-300 rounded-md">
                            <QRCode
                                value={currentUrl}
                                size={192}
                                bgColor={"#ffffff"}
                                fgColor={"#000000"}
                                level={"L"}
                                includeMargin={true}
                            />
                        </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{c.shareDescription}</p>
                    <div className="flex w-full items-center gap-2">
                        <Input value={currentUrl} readOnly />
                        <Button onClick={copyToClipboard}>{c.copy}</Button>
                    </div>
                    <Button onClick={handleDownload} variant="secondary" className="w-full">
                        <Download className="mr-2 h-4 w-4" />
                        {c.download}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export function Footer() {
    const { language } = useLanguage();
    const { settings } = useContactSettings();
    const [dynamicContent, setDynamicContent] = useState<FooterContent | null>(null);
    const [loading, setLoading] = useState(true);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true); 
        getFooterContentOnce().then(data => {
            if (data) {
                setDynamicContent(data);
            }
        }).catch(() => {
            // Fall back to built-in bilingual static footer content
        }).finally(() => {
            setLoading(false);
        });
    }, []);
    
    const c = dynamicContent?.[language] || staticContent[language];
    const s = staticContent[language];
    const info = settings.contactInfo;
    const addressLines = formatGermanAddressLines(info, language === 'de' ? 'de' : 'en');
    const phoneHref = normalizePhoneHref(info.phone);
    const activeSocialLinks = getActiveSocialLinks(settings.socialLinks);
    const legacySocialLinks = (dynamicContent?.socialLinks || []).filter((item) => isSafeHttpUrl(item.href));
    const hasSocialLinks = activeSocialLinks.length > 0 || legacySocialLinks.length > 0;
    
    return (
        <footer data-app-chrome="true" className="bg-card text-card-foreground border-t">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    <div className="md:col-span-2 lg:col-span-2 space-y-4">
                        <div>
                            <Link href="/" className="inline-flex items-center mb-3" aria-label="Nejat Pro">
                                <NejatLogo size="lg" />
                            </Link>
                            <p className="text-muted-foreground max-w-md text-sm leading-relaxed">{c.description}</p>
                        </div>

                        <div className="space-y-1.5 text-sm text-muted-foreground pt-1">
                            <div className="flex items-start gap-2">
                                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                                <div>
                                    <span className="font-medium text-foreground">{info.companyName}</span>
                                    <div className="leading-snug">
                                        {addressLines.join(", ")}
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                <a href={`mailto:${info.email}`} className="inline-flex items-center gap-1.5 hover:text-primary transition-colors">
                                    <Mail className="h-3.5 w-3.5 shrink-0 text-primary" />
                                    {info.email}
                                </a>
                                {info.phone && phoneHref && (
                                    <a href={phoneHref} className="inline-flex items-center gap-1.5 hover:text-primary transition-colors">
                                        <Phone className="h-3.5 w-3.5 shrink-0 text-primary" />
                                        {info.phone}
                                    </a>
                                )}
                            </div>
                        </div>

                        <p className="text-xs text-muted-foreground">{s.copyright}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-8 md:col-span-1 lg:col-span-2">
                        <div>
                            <h4 className="font-semibold mb-4">{c.company}</h4>
                            <ul className="space-y-2">
                                <li><Link href="/about" className="text-muted-foreground hover:text-primary">{c.about}</Link></li>
                                <li><Link href="/contact" className="text-muted-foreground hover:text-primary">{c.contact}</Link></li>
                                <li><Link href="/support" className="text-muted-foreground hover:text-primary">{c.support}</Link></li>
                                <li><Link href="/blog" className="text-muted-foreground hover:text-primary">{s.blog}</Link></li>
                                <li><Link href="/ambassador" className="text-muted-foreground hover:text-primary">{s.ambassador}</Link></li>
                            </ul>
                        </div>
                         <div>
                            <h4 className="font-semibold mb-4">{c.legal}</h4>
                            <ul className="space-y-2">
                                <li><Link href="/terms" className="text-muted-foreground hover:text-primary">{c.terms}</Link></li>
                                <li><Link href="/privacy" className="text-muted-foreground hover:text-primary">{c.privacy}</Link></li>
                                <li><Link href="/imprint" className="text-muted-foreground hover:text-primary">{c.imprint}</Link></li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="mt-12 pt-8 border-t flex flex-col sm:flex-row justify-between items-center gap-4">
                    <Link href="https://www.majesty-developers.com/" target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-primary order-2 sm:order-1">
                        powered by Majesty Developers
                    </Link>
                    <div className="flex flex-wrap items-center justify-center gap-4 order-1 sm:order-2">
                        {isMounted && <ShareDialog c={s} />}
                        {hasSocialLinks && <p className="text-sm font-semibold">{c.followUs}:</p>}
                        {activeSocialLinks.length > 0 ? (
                            <SocialLinksRow socialLinks={settings.socialLinks} iconClassName="h-5 w-5" />
                        ) : (
                            !loading && legacySocialLinks.length > 0 && (
                                <div className="flex flex-wrap items-center gap-3">
                                    {legacySocialLinks.map((social) => {
                                        const platformId = resolvePlatformIdFromLegacyIcon(social.icon);
                                        if (!platformId) return null;
                                        return (
                                            <Link
                                                key={`${social.name}-${social.href}`}
                                                href={social.href}
                                                className="text-muted-foreground hover:text-primary transition-colors"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={social.name}
                                                title={social.name}
                                            >
                                                <SocialBrandIcon platform={platformId} className="h-5 w-5" />
                                                <span className="sr-only">{social.name}</span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            )
                        )}
                    </div>
                </div>
            </div>
        </footer>
    )
}
