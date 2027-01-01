"use client";

import { useState, useEffect } from "react";
import { storage, db } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { doc, setDoc, onSnapshot } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Upload, Image as ImageIcon, ShieldCheck, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/components/language-provider";
import { ADSENSE_CLIENT_ID } from "@/lib/adsense-policy";
import Image from "next/image";

const copy = {
  de: {
    adsTitle: "Google AdSense & Werbeeinstellungen",
    adsDesc:
      "Google AdSense läuft auf allen Feature-Seiten (z. B. Gebetszeiten, Azan, Tasbih, Hadith, Dhikr, Blog usw.) – ausschließlich die Koran-Seite (/quran) bleibt vollständig werbefrei.",
    activeBadge: "Alle Seiten aktiv (außer /quran)",
    disabledBadge: "Global pausiert",
    enableLabel: "Werbung global aktivieren",
    enableDesc:
      "Steuert Google AdSense und interne Banner. Pro-/Patron-Nutzer, Admins und /quran bleiben automatisch werbefrei.",
    publisherLabel: "Publisher-ID (ca-pub)",
    adsTxtLabel: "ads.txt Status",
    excludedLabel: "Ausgeschlossen",
    excludedValue: "/quran (/quran/*), /admin, /login, /signup, /subscribe, /profile, Rechtliches",
    slotLabel: "Content-Seiten Display-Slot-ID (Khutbah, Hadith, Vers, Zitate, Blog)",
    slotDesc:
      "Responsive Displayanzeige unter dem Hauptinhalt auf /khutbah-of-the-week, /hadith-of-the-day, /verse-of-the-day, /islamic-quotes, /blog usw. (dient auch als Fallback).",
    blogSlotLabel: "Blog In-Article-Slot-ID (nach den ersten Absätzen)",
    blogSlotDesc:
      "In-Article-Anzeigeneinheit mitten in jedem Blog-Artikel (/blog/...) nach den ersten Absätzen.",
    blogEndSlotLabel: "Blog Artikelende-Slot-ID (vor „Weitere Themen“/Footer)",
    blogEndSlotDesc:
      "Displayanzeige am Ende jedes Blog-Artikels (Fallback: Blog In-Article oder Content-Display-Slot).",
    homeSlotLabel: "Homepage Display-Slot-ID (unterhalb des ersten Inhaltsblocks)",
    homeSlotDesc:
      "Höchstens 1× Displayanzeige auf der Startseite (nie im Hero; Fallback: Content-Display-Slot).",
    slotPlaceholder: "z. B. 1234567890",
    save: "Alle Slot-IDs speichern",
    invalidSlotTitle: "Ungültige Slot-ID",
    invalidSlotDesc: "Bitte gib nur numerische Google AdSense Slot-IDs ein (6–20 Ziffern).",
    slotSavedTitle: "AdSense Slots gespeichert",
    slotSavedOn: "Manuelle Google-Ad-Blöcke sind jetzt auf Artikel-, Content-Seiten und Startseite (außer /quran) aktiv.",
    slotSavedOff: "Manuelle Slots entfernt – Google Auto Ads bleibt auf allen Seiten (außer /quran) aktiv.",
    toggleTitle: "Werbeeinstellungen aktualisiert",
    toggleOn: "Werbung ist nun global aktiviert (außer /quran).",
    toggleOff: "Werbung wurde global deaktiviert.",
    errorTitle: "Fehler",
    saveError: "Einstellung konnte nicht gespeichert werden.",
    faviconTitle: "Website Icon (Favicon)",
    faviconDesc: "Lade ein Icon hoch, das im Browser-Tab angezeigt wird (PNG empfohlen).",
    chooseFile: "Datei auswählen",
    uploadBtn: "Icon hochladen",
    faviconSuccessTitle: "Favicon aktualisiert",
    faviconSuccessDesc: "Das Website-Icon wurde erfolgreich hochgeladen.",
    uploadError: "Upload fehlgeschlagen.",
  },
  en: {
    adsTitle: "Google AdSense & Ad Settings",
    adsDesc:
      "Google AdSense runs across every feature page (Prayer Times, Adhan, Tasbih, Hadith, Dhikr, Blog, etc.) — only the Holy Quran page (/quran) stays completely ad-free.",
    activeBadge: "Active on all pages (except /quran)",
    disabledBadge: "Globally paused",
    enableLabel: "Enable Ads Globally",
    enableDesc:
      "Controls Google AdSense and internal banners. Pro/Patron members, Admins, and /quran stay automatically ad-free.",
    publisherLabel: "Publisher ID (ca-pub)",
    adsTxtLabel: "ads.txt Status",
    excludedLabel: "Excluded Routes",
    excludedValue: "/quran (/quran/*), /admin, /login, /signup, /subscribe, /profile, Legal",
    slotLabel: "Content Pages Display Slot ID (Khutbah, Hadith, Verse, Quotes, Blog)",
    slotDesc:
      "Responsive Display ad below main content on /khutbah-of-the-week, /hadith-of-the-day, /verse-of-the-day, /islamic-quotes, /blog, etc. (also acts as fallback).",
    blogSlotLabel: "Blog In-Article Slot ID (after first paragraphs)",
    blogSlotDesc:
      "In-Article ad unit embedded inside every blog article (/blog/...) after the opening paragraphs.",
    blogEndSlotLabel: "Blog End-of-Article Slot ID (before Related/Footer)",
    blogEndSlotDesc:
      "Display ad unit at the end of every blog article (falls back to Blog In-Article or Content Display slot).",
    homeSlotLabel: "Homepage Display Slot ID (below first content block)",
    homeSlotDesc:
      "At most 1× Display unit on the Homepage (never inside Hero; falls back to Content Display slot).",
    slotPlaceholder: "e.g. 1234567890",
    save: "Save All Slot IDs",
    invalidSlotTitle: "Invalid Slot ID",
    invalidSlotDesc: "Please enter numeric Google AdSense slot IDs only (6–20 digits).",
    slotSavedTitle: "AdSense Slots Saved",
    slotSavedOn: "Manual Google Ad units are now active on blog articles, content pages, and Homepage (except /quran).",
    slotSavedOff: "Manual slots removed — Google Auto Ads remains active on all pages (except /quran).",
    toggleTitle: "Ad Settings Updated",
    toggleOn: "Ads are now globally enabled (except /quran).",
    toggleOff: "Ads have been globally disabled.",
    errorTitle: "Error",
    saveError: "Setting could not be saved.",
    faviconTitle: "Website Icon (Favicon)",
    faviconDesc: "Upload an icon shown in browser tabs (PNG recommended).",
    chooseFile: "Choose File",
    uploadBtn: "Upload Icon",
    faviconSuccessTitle: "Favicon Updated",
    faviconSuccessDesc: "The website icon was uploaded successfully.",
    uploadError: "Upload failed.",
  },
};

export function GeneralSettingsForm() {
  const { language } = useLanguage();
  const c = copy[language === "de" ? "de" : "en"];

  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [savingSlot, setSavingSlot] = useState(false);
  const [adsenseContentSlotId, setAdsenseContentSlotId] = useState("");
  const [adsenseBlogInArticleSlotId, setAdsenseBlogInArticleSlotId] = useState("");
  const [adsenseBlogEndSlotId, setAdsenseBlogEndSlotId] = useState("");
  const [adsenseHomeSlotId, setAdsenseHomeSlotId] = useState("");
  const [currentSettings, setCurrentSettings] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const docRef = doc(db, "config", "siteSettings");
    const unsub = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setCurrentSettings(data);
          setAdsenseContentSlotId(
            typeof data.adsenseContentSlotId === "string" && data.adsenseContentSlotId
              ? data.adsenseContentSlotId
              : typeof data.adsenseSlotId === "string"
                ? data.adsenseSlotId
                : ""
          );
          setAdsenseBlogInArticleSlotId(
            typeof data.adsenseBlogInArticleSlotId === "string" && data.adsenseBlogInArticleSlotId
              ? data.adsenseBlogInArticleSlotId
              : typeof data.adsenseBlogSlotId === "string"
                ? data.adsenseBlogSlotId
                : ""
          );
          setAdsenseBlogEndSlotId(
            typeof data.adsenseBlogEndSlotId === "string" ? data.adsenseBlogEndSlotId : ""
          );
          setAdsenseHomeSlotId(
            typeof data.adsenseHomeSlotId === "string" ? data.adsenseHomeSlotId : ""
          );
        }
        setLoading(false);
      },
      (error) => {
        console.error("Error loading site settings:", error);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const adsEnabled = currentSettings?.adsEnabled !== false;

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      const storageRef = ref(storage, `site/favicon-${Date.now()}.png`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);

      const docRef = doc(db, "config", "siteSettings");
      await setDoc(docRef, { faviconUrl: url }, { merge: true });

      toast({ title: c.faviconSuccessTitle, description: c.faviconSuccessDesc });
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: c.errorTitle, description: c.uploadError });
    } finally {
      setUploading(false);
    }
  };

  const toggleAds = async (checked: boolean) => {
    try {
      const docRef = doc(db, "config", "siteSettings");
      await setDoc(docRef, { adsEnabled: checked }, { merge: true });
      toast({ title: c.toggleTitle, description: checked ? c.toggleOn : c.toggleOff });
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: c.errorTitle, description: c.saveError });
    }
  };

  const handleSaveAdsenseSlot = async () => {
    const trimmedContent = adsenseContentSlotId.trim();
    const trimmedBlogInArticle = adsenseBlogInArticleSlotId.trim();
    const trimmedBlogEnd = adsenseBlogEndSlotId.trim();
    const trimmedHome = adsenseHomeSlotId.trim();

    const allSlots = [trimmedContent, trimmedBlogInArticle, trimmedBlogEnd, trimmedHome];
    if (allSlots.some((s) => s && !/^\d{6,20}$/.test(s))) {
      toast({ variant: "destructive", title: c.invalidSlotTitle, description: c.invalidSlotDesc });
      return;
    }
    setSavingSlot(true);
    try {
      const docRef = doc(db, "config", "siteSettings");
      await setDoc(
        docRef,
        {
          adsenseSlotId: trimmedContent,
          adsenseBlogSlotId: trimmedBlogInArticle,
          adsenseContentSlotId: trimmedContent,
          adsenseBlogInArticleSlotId: trimmedBlogInArticle,
          adsenseBlogEndSlotId: trimmedBlogEnd,
          adsenseHomeSlotId: trimmedHome,
        },
        { merge: true }
      );
      toast({
        title: c.slotSavedTitle,
        description: allSlots.some(Boolean) ? c.slotSavedOn : c.slotSavedOff,
      });
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: c.errorTitle, description: c.saveError });
    } finally {
      setSavingSlot(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>{c.adsTitle}</CardTitle>
            <Badge
              variant={adsEnabled ? "default" : "secondary"}
              className={adsEnabled ? "bg-emerald-700 hover:bg-emerald-800 text-white gap-1" : ""}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {adsEnabled ? c.activeBadge : c.disabledBadge}
            </Badge>
          </div>
          <CardDescription>{c.adsDesc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs rounded-lg border bg-muted/30 p-3.5">
            <div>
              <span className="font-semibold text-foreground">{c.publisherLabel}:</span>
              <p className="font-mono text-muted-foreground mt-0.5">{ADSENSE_CLIENT_ID}</p>
            </div>
            <div>
              <span className="font-semibold text-foreground">{c.adsTxtLabel}:</span>
              <div className="mt-0.5">
                <a
                  href="/ads.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-primary hover:underline"
                >
                  /ads.txt <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
            <div>
              <span className="font-semibold text-foreground">{c.excludedLabel}:</span>
              <p className="text-muted-foreground mt-0.5">{c.excludedValue}</p>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30 gap-4">
            <div className="space-y-0.5">
              <Label className="text-base">{c.enableLabel}</Label>
              <p className="text-sm text-muted-foreground">{c.enableDesc}</p>
            </div>
            <Switch checked={adsEnabled} onCheckedChange={toggleAds} />
          </div>

          <div className="p-4 border rounded-lg space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="adsense-blog-in-article-slot-id" className="text-sm font-medium">
                {c.blogSlotLabel}
              </Label>
              <p className="text-xs text-muted-foreground">{c.blogSlotDesc}</p>
              <Input
                id="adsense-blog-in-article-slot-id"
                value={adsenseBlogInArticleSlotId}
                onChange={(e) => setAdsenseBlogInArticleSlotId(e.target.value)}
                placeholder={c.slotPlaceholder}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="adsense-blog-end-slot-id" className="text-sm font-medium">
                {c.blogEndSlotLabel}
              </Label>
              <p className="text-xs text-muted-foreground">{c.blogEndSlotDesc}</p>
              <Input
                id="adsense-blog-end-slot-id"
                value={adsenseBlogEndSlotId}
                onChange={(e) => setAdsenseBlogEndSlotId(e.target.value)}
                placeholder={c.slotPlaceholder}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="adsense-content-slot-id" className="text-sm font-medium">
                {c.slotLabel}
              </Label>
              <p className="text-xs text-muted-foreground">{c.slotDesc}</p>
              <Input
                id="adsense-content-slot-id"
                value={adsenseContentSlotId}
                onChange={(e) => setAdsenseContentSlotId(e.target.value)}
                placeholder={c.slotPlaceholder}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="adsense-home-slot-id" className="text-sm font-medium">
                {c.homeSlotLabel}
              </Label>
              <p className="text-xs text-muted-foreground">{c.homeSlotDesc}</p>
              <Input
                id="adsense-home-slot-id"
                value={adsenseHomeSlotId}
                onChange={(e) => setAdsenseHomeSlotId(e.target.value)}
                placeholder={c.slotPlaceholder}
              />
            </div>

            <div className="pt-1 flex justify-end">
              <Button
                type="button"
                onClick={handleSaveAdsenseSlot}
                disabled={savingSlot}
                className="shrink-0"
              >
                {savingSlot ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {c.save}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{c.faviconTitle}</CardTitle>
          <CardDescription>{c.faviconDesc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-6">
            <div className="h-16 w-16 border rounded-lg flex items-center justify-center bg-muted overflow-hidden relative">
              {typeof currentSettings?.faviconUrl === "string" && currentSettings.faviconUrl ? (
                <Image
                  src={currentSettings.faviconUrl}
                  alt="Favicon"
                  fill
                  className="object-contain"
                  unoptimized
                />
              ) : (
                <ImageIcon className="h-8 w-8 text-muted-foreground" />
              )}
            </div>
            <div className="flex-1 space-y-2">
              <Label htmlFor="favicon-input">{c.chooseFile}</Label>
              <Input
                id="favicon-input"
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </div>
          </div>
          <Button onClick={handleUpload} disabled={!file || uploading} className="w-full">
            {uploading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            {c.uploadBtn}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
