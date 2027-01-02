"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/components/language-provider";
import {
  ADSENSE_CLIENT_ID,
  ADSENSE_SLOT_DEFINITIONS,
  DEFAULT_ADSENSE_SLOTS,
  buildDefaultSiteSettingsAdPayload,
  isValidAdSenseSlotId,
} from "@/lib/adsense-policy";
import { Database, Loader2, ShieldCheck, Settings2 } from "lucide-react";

const copy = {
  de: {
    title: "Google AdSense Slot-Übersicht (25 Bereiche · 67 Features)",
    desc: "Koran-, Mushaf-, Vers-, Hisnul-Muslim-, Hadith-, Checkout-, Admin- & Rechtstext-Seiten bleiben 100 % werbefrei. Auth/Profil/Tagebuch/Spenden nur dezent am Ende. Legacy-Slots 8081579963 & 5455416627 sind gesperrt.",
    saveBtn: "Save to Database",
    saving: "Speichere...",
    openSettings: "Alle 25 Slots & 67-Feature-Mapping",
    savedToastTitle: "In Datenbank gespeichert",
    savedToastDesc: "Alle 25 AdSense-Slots + Denylist wurden in config/siteSettings gespeichert.",
    errorTitle: "Fehler beim Speichern",
    errorDesc: "Firestore konnte nicht aktualisiert werden.",
    savedLabel: "gespeichert",
    defaultLabel: "Standard",
  },
  en: {
    title: "Google AdSense Slot Overview (25 Areas · 67 Features)",
    desc: "Quran, Mushaf, Verse, Hisnul Muslim, Hadith, Checkout, Admin & Legal pages stay 100% ad-free. Auth/Profile/Diary/Donations stay discreet at bottom. Legacy slots 8081579963 & 5455416627 are blocked.",
    saveBtn: "Save to Database",
    saving: "Saving...",
    openSettings: "All 25 Slots & 67-Feature Mapping",
    savedToastTitle: "Saved to Database",
    savedToastDesc: "All 25 AdSense slots and denylist were saved to config/siteSettings.",
    errorTitle: "Save Error",
    errorDesc: "Could not update Firestore.",
    savedLabel: "saved",
    defaultLabel: "Default",
  },
};

export function AdSenseSlotsSummary() {
  const { language } = useLanguage();
  const c = copy[language === "de" ? "de" : "en"];
  const { toast } = useToast();
  const [savedMap, setSavedMap] = useState<Record<string, string>>({});
  const [adsEnabled, setAdsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "config", "siteSettings"),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setAdsEnabled(d?.adsEnabled !== false);
          const next: Record<string, string> = {};
          for (const def of ADSENSE_SLOT_DEFINITIONS) {
            if (typeof d[def.field] === "string" && d[def.field].trim()) {
              next[def.key] = d[def.field].trim();
            }
          }
          setSavedMap(next);
        }
      },
      () => {
        // Ignore read error
      }
    );
    return () => unsub();
  }, []);

  const savedCount = ADSENSE_SLOT_DEFINITIONS.filter((def) =>
    isValidAdSenseSlotId(savedMap[def.key])
  ).length;

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const payload = buildDefaultSiteSettingsAdPayload(DEFAULT_ADSENSE_SLOTS, adsEnabled);
      await setDoc(doc(db, "config", "siteSettings"), payload, { merge: true });
      toast({
        title: c.savedToastTitle,
        description: c.savedToastDesc,
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: c.errorTitle,
        description: c.errorDesc,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-lg">{c.title}</CardTitle>
              <Badge
                variant={savedCount === ADSENSE_SLOT_DEFINITIONS.length ? "default" : "secondary"}
                className={
                  savedCount === ADSENSE_SLOT_DEFINITIONS.length
                    ? "bg-emerald-700 hover:bg-emerald-800 text-white gap-1 text-[11px]"
                    : "text-[11px]"
                }
              >
                <ShieldCheck className="h-3 w-3" />
                {savedCount}/{ADSENSE_SLOT_DEFINITIONS.length} {c.savedLabel}
              </Badge>
              <Badge variant="outline" className="font-mono text-[11px]">
                {ADSENSE_CLIENT_ID}
              </Badge>
            </div>
            <CardDescription className="text-xs">{c.desc}</CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              type="button"
              size="sm"
              onClick={handleSaveAll}
              disabled={saving}
            >
              {saving ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Database className="mr-1.5 h-3.5 w-3.5" />
              )}
              {saving ? c.saving : c.saveBtn}
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/system-settings?tab=site_settings">
                <Settings2 className="mr-1.5 h-3.5 w-3.5" />
                {c.openSettings}
              </Link>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {ADSENSE_SLOT_DEFINITIONS.map((def) => {
            const dbVal = savedMap[def.key];
            const isSaved = isValidAdSenseSlotId(dbVal);
            return (
              <div
                key={def.key}
                className="rounded-md border bg-muted/20 px-2.5 py-2 text-xs"
              >
                <div className="font-semibold truncate">{def.name}</div>
                <div className="flex items-center justify-between gap-1 mt-0.5">
                  <span className="font-mono text-[11px] text-primary">
                    {isSaved ? dbVal : def.defaultSlotId}
                  </span>
                  <span
                    className={`text-[10px] ${
                      isSaved
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-muted-foreground"
                    }`}
                  >
                    {isSaved ? "✓ DB" : c.defaultLabel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
