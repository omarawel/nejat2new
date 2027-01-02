"use client";

import { useState, useEffect, useMemo } from "react";
import { storage, db } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { doc, setDoc, onSnapshot } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Loader2,
  Upload,
  Image as ImageIcon,
  ShieldCheck,
  ShieldBan,
  ExternalLink,
  Database,
  RotateCcw,
  Search,
  CheckCircle2,
  Ban,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/components/language-provider";
import {
  ADSENSE_CLIENT_ID,
  ADSENSE_SLOT_DEFINITIONS,
  BANNED_ADSENSE_SLOTS_INFO,
  DEFAULT_ADS_NO_AD_ROUTES,
  DEFAULT_ADSENSE_SLOTS,
  EXTRA_PAGE_ADSENSE_MAPPINGS,
  FEATURE_ADSENSE_MAPPINGS,
  buildDefaultSiteSettingsAdPayload,
  isBannedAdSenseSlotId,
  isValidAdSenseSlotId,
  type AdSlotKey,
} from "@/lib/adsense-policy";
import Image from "next/image";

const copy = {
  de: {
    adsTitle: "Google AdSense & Slot-Mapping (29 aktiv + 3 optional)",
    adsDesc:
      "Alle 25 responsiven Bereichs-Slots + 4 aktive Multi-Platzierungs-Slots (Home Mitte/In-Feed/Unten & Blog-Liste In-Feed 2) sowie 3 optionale Reserve-Keys. Koran-, Mushaf-, Vers-, Hisnul-Muslim-, Hadith-, Checkout-, Admin- & Rechtstext-Seiten bleiben 100 % werbefrei.",
    activeBadge: "Aktiv (außer Denylist)",
    disabledBadge: "Global pausiert",
    enableLabel: "Werbung global aktivieren",
    enableDesc:
      "Steuert Google AdSense und interne Banner. Pro-/Patron-Nutzer, Admins und alle ausgeschlossenen Seiten bleiben automatisch werbefrei.",
    publisherLabel: "Publisher-ID (ca-pub)",
    adsTxtLabel: "ads.txt Status",
    savedCountLabel: "In Datenbank gespeichert",
    slotsHeading: "32 AdSense-Config-Slots (29 aktiv · 3 optional)",
    slotsSub:
      "Bearbeite bei Bedarf die numerischen Slot-IDs und klicke auf „Save to Database“, um alle Slots inkl. Denylist in Firestore (config/siteSettings) zu speichern. Optionale Felder können leer bleiben (rendern dann nichts).",
    loadDefaults: "29 Standard-Slots laden",
    saveToDb: "Save to Database",
    saving: "Speichere...",
    synced: "Gespeichert",
    unsaved: "Geändert / Fehlt",
    optionalEmpty: "Optional (leer)",
    bannedTitle: "Gesperrte Legacy-Slots (NICHT verwenden)",
    denylistTitle: "Harte Denylist (adsNoAdRoutes — Prefix-Match)",
    denylistDesc:
      "Auf all diesen Routen (inkl. Unterpfaden wie /quran/*, /hadith/*) wird kein <ins class='adsbygoogle'> gerendert und AdSense pausiert.",
    mappingTitle: "Vollständiges Mapping: 67 Features + Blog/News/Home/Auth",
    mappingDesc:
      "Zentrale Zuordnung jeder Funktion zu ihrem Bereichs-Slot oder zur harten Denylist.",
    searchPlaceholder: "Feature, Route oder Slot-ID suchen...",
    filterAll: "Alle",
    filterAllowed: "Ads aktiv",
    filterBlocked: "Werbefrei",
    colNum: "#",
    colFeature: "Feature / Seite",
    colRoute: "Route",
    colAds: "Ads?",
    colSlot: "Bereich & Slot-ID",
    yesLabel: "Ja",
    yesCondLabel: "Ja*",
    noLabel: "NEIN",
    condFootnote:
      "* Auswendiglernen, Hatim, Quranische Emotion & Wunder des Korans: Werbung wird automatisch ausgeblendet, sobald Korantext/Verse sichtbar sind.",
    slotPlaceholder: "z. B. 6030131696",
    optionalPlaceholder: "Optional — leer lassen bis Slot in AdSense erstellt",
    invalidSlotTitle: "Ungültige Slot-ID",
    invalidSlotDesc:
      "Bitte gib nur gültige numerische Google AdSense Slot-IDs ein (6–20 Ziffern) und keine gesperrten Legacy-Slots (8081579963, 5455416627).",
    defaultsLoadedTitle: "Standard-Slots geladen",
    defaultsLoadedDesc:
      "Alle 29 aktiven Standard-Slot-IDs (und 3 leere optionale Keys) wurden eingetragen. Klicke auf „Save to Database“, um sie in Firestore zu speichern.",
    slotSavedTitle: "In Datenbank gespeichert",
    slotSavedDesc:
      "Alle AdSense-Slots, Publisher-ID und adsNoAdRoutes wurden erfolgreich in Firestore (config/siteSettings) gespeichert.",
    toggleTitle: "Werbeeinstellungen aktualisiert",
    toggleOn: "Werbung ist nun global aktiviert (Denylist bleibt 100 % werbefrei).",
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
    adsTitle: "Google AdSense & Slot Mapping (29 Active + 3 Optional)",
    adsDesc:
      "All 25 responsive area slots + 4 active multi-placement slots (Home Mid/In-Feed/Bottom & Blog List In-Feed 2) plus 3 optional reserve keys. Quran, Mushaf, Verse, Hisnul Muslim, Hadith, Checkout, Admin & Legal pages stay 100% ad-free.",
    activeBadge: "Active (except denylist)",
    disabledBadge: "Globally paused",
    enableLabel: "Enable Ads Globally",
    enableDesc:
      "Controls Google AdSense and internal banners. Pro/Patron members, Admins, and all excluded routes stay automatically ad-free.",
    publisherLabel: "Publisher ID (ca-pub)",
    adsTxtLabel: "ads.txt Status",
    savedCountLabel: "Saved in Database",
    slotsHeading: "32 AdSense Config Slots (29 Active · 3 Optional)",
    slotsSub:
      "Review or edit the numeric slot IDs below and click “Save to Database” to persist all slots and the denylist to Firestore (config/siteSettings). Optional fields may stay empty (collapsed cleanly).",
    loadDefaults: "Load 29 Default Slots",
    saveToDb: "Save to Database",
    saving: "Saving...",
    synced: "Saved",
    unsaved: "Modified / Missing",
    optionalEmpty: "Optional (empty)",
    bannedTitle: "Blocked Legacy Slots (DO NOT use)",
    denylistTitle: "Hard Denylist (adsNoAdRoutes — Prefix Match)",
    denylistDesc:
      "On all of these routes (including sub-paths like /quran/*, /hadith/*), zero <ins class='adsbygoogle'> units render and ad requests stay paused.",
    mappingTitle: "Complete Mapping: 67 Features + Blog/News/Home/Auth",
    mappingDesc:
      "Central assignment of every feature to its area slot or the hard denylist.",
    searchPlaceholder: "Search feature, route, or slot ID...",
    filterAll: "All",
    filterAllowed: "Ads active",
    filterBlocked: "Ad-free",
    colNum: "#",
    colFeature: "Feature / Page",
    colRoute: "Route",
    colAds: "Ads?",
    colSlot: "Area & Slot ID",
    yesLabel: "Yes",
    yesCondLabel: "Yes*",
    noLabel: "NO",
    condFootnote:
      "* Memorization, Hatim, Quranic Emotion & Quran Miracles: ads are automatically hidden whenever Quran text/verses appear on screen.",
    slotPlaceholder: "e.g. 6030131696",
    optionalPlaceholder: "Optional — leave blank until created in AdSense",
    invalidSlotTitle: "Invalid Slot ID",
    invalidSlotDesc:
      "Please enter valid numeric Google AdSense slot IDs only (6–20 digits) and never banned legacy slots (8081579963, 5455416627).",
    defaultsLoadedTitle: "Default Slots Loaded",
    defaultsLoadedDesc:
      "All 29 active default slot IDs (and 3 empty optional keys) were filled into the form. Click “Save to Database” to persist them to Firestore.",
    slotSavedTitle: "Saved to Database",
    slotSavedDesc:
      "All AdSense slots, publisher ID, and adsNoAdRoutes were successfully saved to Firestore (config/siteSettings).",
    toggleTitle: "Ad Settings Updated",
    toggleOn: "Ads are now globally enabled (denylist remains 100% ad-free).",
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

function createEmptySlotsState(): Record<AdSlotKey, string> {
  const initial = {} as Record<AdSlotKey, string>;
  for (const def of ADSENSE_SLOT_DEFINITIONS) {
    initial[def.key] = "";
  }
  return initial;
}

export function GeneralSettingsForm() {
  const { language } = useLanguage();
  const c = copy[language === "de" ? "de" : "en"];

  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [savingSlot, setSavingSlot] = useState(false);
  const [slotValues, setSlotValues] = useState<Record<AdSlotKey, string>>(
    createEmptySlotsState
  );
  const [savedValues, setSavedValues] = useState<Record<AdSlotKey, string>>(
    createEmptySlotsState
  );
  const [currentSettings, setCurrentSettings] = useState<Record<string, unknown> | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [mappingFilter, setMappingFilter] = useState<"all" | "allowed" | "blocked">(
    "all"
  );
  const { toast } = useToast();

  useEffect(() => {
    const docRef = doc(db, "config", "siteSettings");
    const unsub = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setCurrentSettings(data);
          const next = createEmptySlotsState();
          for (const def of ADSENSE_SLOT_DEFINITIONS) {
            const raw = data[def.field];
            if (typeof raw === "string" && raw.trim()) {
              next[def.key] = raw.trim();
            } else if (
              def.key === "content" &&
              typeof data.adsenseSlotId === "string" &&
              data.adsenseSlotId.trim()
            ) {
              next[def.key] = data.adsenseSlotId.trim();
            } else if (
              def.key === "blogInArticle" &&
              typeof data.adsenseBlogSlotId === "string" &&
              data.adsenseBlogSlotId.trim()
            ) {
              next[def.key] = data.adsenseBlogSlotId.trim();
            } else {
              next[def.key] = "";
            }
          }
          setSavedValues(next);
          setSlotValues((prev) => {
            const hasAnyPrev = Object.values(prev).some(Boolean);
            return hasAnyPrev ? prev : next;
          });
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

  const savedCount = useMemo(
    () =>
      ADSENSE_SLOT_DEFINITIONS.filter((def) =>
        isValidAdSenseSlotId(savedValues[def.key])
      ).length,
    [savedValues]
  );

  const allMappings = useMemo(
    () => [...FEATURE_ADSENSE_MAPPINGS, ...EXTRA_PAGE_ADSENSE_MAPPINGS],
    []
  );

  const filteredMappings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allMappings.filter((entry) => {
      if (mappingFilter === "allowed" && !entry.adsAllowed) return false;
      if (mappingFilter === "blocked" && entry.adsAllowed) return false;
      if (!q) return true;
      const slotId = entry.slotKey
        ? slotValues[entry.slotKey] || DEFAULT_ADSENSE_SLOTS[entry.slotKey]
        : "";
      const slotDef = entry.slotKey
        ? ADSENSE_SLOT_DEFINITIONS.find((s) => s.key === entry.slotKey)?.name || ""
        : "";
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.route.toLowerCase().includes(q) ||
        slotId.includes(q) ||
        slotDef.toLowerCase().includes(q)
      );
    });
  }, [allMappings, mappingFilter, searchQuery, slotValues]);

  const handleLoadDefaults = () => {
    setSlotValues({ ...DEFAULT_ADSENSE_SLOTS });
    toast({
      title: c.defaultsLoadedTitle,
      description: c.defaultsLoadedDesc,
    });
  };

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

  const handleSaveAdsenseSlots = async () => {
    for (const def of ADSENSE_SLOT_DEFINITIONS) {
      const raw = (slotValues[def.key] || "").trim();
      if (raw && (!isValidAdSenseSlotId(raw) || isBannedAdSenseSlotId(raw))) {
        toast({
          variant: "destructive",
          title: c.invalidSlotTitle,
          description: `${def.name}: ${c.invalidSlotDesc}`,
        });
        return;
      }
    }

    setSavingSlot(true);
    try {
      const payload = buildDefaultSiteSettingsAdPayload(slotValues, adsEnabled);
      const docRef = doc(db, "config", "siteSettings");
      await setDoc(docRef, payload, { merge: true });
      const nextSaved = createEmptySlotsState();
      for (const def of ADSENSE_SLOT_DEFINITIONS) {
        nextSaved[def.key] = (slotValues[def.key] || "").trim();
      }
      setSavedValues(nextSaved);
      toast({
        title: c.slotSavedTitle,
        description: c.slotSavedDesc,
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
              className={
                adsEnabled
                  ? "bg-emerald-700 hover:bg-emerald-800 text-white gap-1"
                  : ""
              }
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {adsEnabled ? c.activeBadge : c.disabledBadge}
            </Badge>
          </div>
          <CardDescription>{c.adsDesc}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Status Header */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs rounded-lg border bg-muted/30 p-3.5">
            <div>
              <span className="font-semibold text-foreground">{c.publisherLabel}:</span>
              <p className="font-mono text-muted-foreground mt-0.5">
                {ADSENSE_CLIENT_ID}
              </p>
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
              <span className="font-semibold text-foreground">
                {c.savedCountLabel}:
              </span>
              <p className="mt-0.5 font-semibold flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {savedCount} / {ADSENSE_SLOT_DEFINITIONS.filter((d) => !d.optional).length}{" "}
                {language === "de" ? "aktiv" : "active"} ({ADSENSE_SLOT_DEFINITIONS.length} Keys)
              </p>
            </div>
          </div>

          {/* Global Toggle */}
          <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30 gap-4">
            <div className="space-y-0.5">
              <Label className="text-base">{c.enableLabel}</Label>
              <p className="text-sm text-muted-foreground">{c.enableDesc}</p>
            </div>
            <Switch checked={adsEnabled} onCheckedChange={toggleAds} />
          </div>

          {/* 12 Active Area Slots */}
          <div className="p-4 border rounded-lg space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="font-semibold text-base">{c.slotsHeading}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{c.slotsSub}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleLoadDefaults}
                >
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                  {c.loadDefaults}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleSaveAdsenseSlots}
                  disabled={savingSlot}
                >
                  {savingSlot ? (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Database className="mr-1.5 h-3.5 w-3.5" />
                  )}
                  {savingSlot ? c.saving : c.saveToDb}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ADSENSE_SLOT_DEFINITIONS.map((def) => {
                const currentVal = slotValues[def.key] || "";
                const savedVal = savedValues[def.key] || "";
                const isOptionalEmpty =
                  Boolean(def.optional) && currentVal.trim() === "" && savedVal.trim() === "";
                const isSynced =
                  (isValidAdSenseSlotId(currentVal) && currentVal.trim() === savedVal.trim()) ||
                  isOptionalEmpty;
                const isBanned = isBannedAdSenseSlotId(currentVal);
                return (
                  <div
                    key={def.key}
                    className="space-y-1.5 rounded-lg border bg-card p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Label
                        htmlFor={`adsense-slot-${def.key}`}
                        className="text-sm font-semibold"
                      >
                        {def.name}
                      </Label>
                      <Badge
                        variant={isBanned ? "destructive" : isSynced ? "outline" : "secondary"}
                        className={
                          isSynced && !isBanned && !isOptionalEmpty
                            ? "text-[10px] border-emerald-600/40 text-emerald-700 dark:text-emerald-400"
                            : "text-[10px]"
                        }
                      >
                        {isBanned
                          ? "BLOCKED"
                          : isOptionalEmpty
                            ? c.optionalEmpty
                            : isSynced
                              ? c.synced
                              : c.unsaved}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {language === "de" ? def.usageDe : def.usageEn}
                    </p>
                    <div className="flex items-center gap-2 pt-0.5">
                      <Input
                        id={`adsense-slot-${def.key}`}
                        value={currentVal}
                        onChange={(e) =>
                          setSlotValues((prev) => ({
                            ...prev,
                            [def.key]: e.target.value,
                          }))
                        }
                        placeholder={def.optional ? c.optionalPlaceholder : c.slotPlaceholder}
                        className="font-mono text-sm h-9"
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground font-mono">
                      {def.field} · {def.format}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex flex-wrap justify-end gap-2 border-t">
              <Button
                type="button"
                onClick={handleSaveAdsenseSlots}
                disabled={savingSlot}
                className="shrink-0"
              >
                {savingSlot ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Database className="mr-2 h-4 w-4" />
                )}
                {savingSlot ? c.saving : c.saveToDb}
              </Button>
            </div>
          </div>

          {/* Banned Legacy Slots */}
          <div className="p-4 border border-destructive/30 bg-destructive/5 rounded-lg space-y-2.5">
            <div className="flex items-center gap-2 font-semibold text-sm text-destructive">
              <Ban className="h-4 w-4" />
              {c.bannedTitle}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BANNED_ADSENSE_SLOTS_INFO.map((item) => (
                <div
                  key={item.slotId}
                  className="rounded-md border border-destructive/20 bg-background/70 p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold line-through text-muted-foreground">
                      {item.name}
                    </span>
                    <span className="font-mono line-through text-destructive">
                      {item.slotId}
                    </span>
                  </div>
                  <p className="text-muted-foreground mt-1">
                    {language === "de" ? item.reasonDe : item.reasonEn}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Denylist */}
          <div className="p-4 border rounded-lg bg-muted/20 space-y-2.5">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <ShieldBan className="h-4 w-4 text-primary" />
              {c.denylistTitle}
            </div>
            <p className="text-xs text-muted-foreground">{c.denylistDesc}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {DEFAULT_ADS_NO_AD_ROUTES.map((route) => (
                <Badge
                  key={route}
                  variant="outline"
                  className="font-mono text-[11px] border-destructive/30 text-destructive"
                >
                  {route}
                </Badge>
              ))}
            </div>
          </div>

          {/* Full 67-Feature Mapping Table */}
          <div className="p-4 border rounded-lg space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="font-semibold text-base">{c.mappingTitle}</h3>
                <p className="text-xs text-muted-foreground">{c.mappingDesc}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(["all", "allowed", "blocked"] as const).map((f) => (
                  <Button
                    key={f}
                    type="button"
                    size="sm"
                    variant={mappingFilter === f ? "default" : "outline"}
                    className="h-8 text-xs"
                    onClick={() => setMappingFilter(f)}
                  >
                    {f === "all"
                      ? `${c.filterAll} (${allMappings.length})`
                      : f === "allowed"
                        ? c.filterAllowed
                        : c.filterBlocked}
                  </Button>
                ))}
              </div>
            </div>

            <div className="relative">
              <Search className="h-4 w-4 text-muted-foreground absolute left-2.5 top-2.5" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={c.searchPlaceholder}
                className="pl-8 h-9 text-sm"
              />
            </div>

            <div className="max-h-[420px] overflow-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">{c.colNum}</TableHead>
                    <TableHead>{c.colFeature}</TableHead>
                    <TableHead>{c.colRoute}</TableHead>
                    <TableHead className="w-20">{c.colAds}</TableHead>
                    <TableHead>{c.colSlot}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMappings.map((entry) => {
                    const slotDef = entry.slotKey
                      ? ADSENSE_SLOT_DEFINITIONS.find((s) => s.key === entry.slotKey)
                      : null;
                    const resolvedId = entry.slotKey
                      ? slotValues[entry.slotKey] ||
                        DEFAULT_ADSENSE_SLOTS[entry.slotKey]
                      : "—";
                    return (
                      <TableRow key={`${entry.number ?? "x"}-${entry.route}`}>
                        <TableCell className="text-xs text-muted-foreground font-mono">
                          {entry.number ?? "—"}
                        </TableCell>
                        <TableCell className="text-xs font-medium">
                          <div>{entry.name}</div>
                          {(entry.noteDe || entry.noteEn) && (
                            <div className="text-[10px] text-muted-foreground">
                              {language === "de" ? entry.noteDe : entry.noteEn}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-xs font-mono text-muted-foreground">
                          {entry.route}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={entry.adsAllowed ? "outline" : "destructive"}
                            className="text-[10px]"
                          >
                            {!entry.adsAllowed
                              ? c.noLabel
                              : entry.conditional
                                ? c.yesCondLabel
                                : c.yesLabel}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs">
                          {entry.adsAllowed && slotDef ? (
                            <span className="font-mono">
                              {resolvedId}{" "}
                              <span className="text-muted-foreground font-sans">
                                ({slotDef.name.replace(/^Nejat\s+/, "")})
                              </span>
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
            <p className="text-[11px] text-muted-foreground">{c.condFootnote}</p>
          </div>
        </CardContent>
      </Card>

      {/* Favicon Card */}
      <Card>
        <CardHeader>
          <CardTitle>{c.faviconTitle}</CardTitle>
          <CardDescription>{c.faviconDesc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-6">
            <div className="h-16 w-16 border rounded-lg flex items-center justify-center bg-muted overflow-hidden relative">
              {typeof currentSettings?.faviconUrl === "string" &&
              currentSettings.faviconUrl ? (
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
          <Button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="w-full"
          >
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
