"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/lib/firebase";
import { useLanguage } from "@/components/language-provider";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Check, Plus, RotateCcw, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  computeDhikrSummary,
  getTodayDateKey,
  recalculateRecord,
  saveDailyDhikrProgress,
  subscribeToDailyDhikrProgress,
  type DailyDhikrItem,
  type DailyDhikrRecord,
} from "@/lib/dhikr-progress";

const content = {
  de: {
    title: "Täglicher Adhkar-Tracker",
    subtitle:
      "Verfolge deine täglichen Lobpreisungen mit Zielen, Zähler und automatischem Tageswechsel.",
    completedLabel: "Abgeschlossen",
    totalLabel: "Gesamt heute",
    dailyGoalRate: "Tagesziel",
    addCustom: "Eigenes Dhikr hinzufügen",
    resetDay: "Heute zurücksetzen",
    resetDayDone: "Heutige Zähler wurden zurückgesetzt.",
    tapToCount: "+1 Zählen",
    plusFive: "+5",
    resetItem: "Zurücksetzen",
    deleteItem: "Entfernen",
    completedText: "Ziel erreicht",
    syncCloud: "Mit deinem Konto synchronisiert",
    syncLocal: "Lokal gespeichert (anmelden für Cloud-Sync)",
    dialogTitle: "Eigenes tägliches Dhikr erstellen",
    dialogDesc: "Füge ein persönliches Bittgebet oder einen Dhikr mit Tagesziel hinzu.",
    fieldTitle: "Titel",
    fieldTitlePlaceholder: "z. B. Ya Hayyu Ya Qayyum",
    fieldArabic: "Arabisch (optional)",
    fieldArabicPlaceholder: "يَا حَيُّ يَا قَيُّومُ",
    fieldTranslit: "Transliteration (optional)",
    fieldTranslitPlaceholder: "Ya Hayyu Ya Qayyum",
    fieldTarget: "Tagesziel",
    saveButton: "Hinzufügen",
    cancelButton: "Abbrechen",
    addedToast: "Dhikr hinzugefügt",
    titleRequired: "Bitte gib einen Titel ein.",
  },
  en: {
    title: "Daily Adhkar Tracker",
    subtitle:
      "Track your daily remembrances with target counts, quick tap counters, and daily reset.",
    completedLabel: "Completed",
    totalLabel: "Total today",
    dailyGoalRate: "Daily goal",
    addCustom: "Add Custom Dhikr",
    resetDay: "Reset Today",
    resetDayDone: "Today's counters have been reset.",
    tapToCount: "+1 Count",
    plusFive: "+5",
    resetItem: "Reset",
    deleteItem: "Remove",
    completedText: "Goal reached",
    syncCloud: "Synced to your account",
    syncLocal: "Saved locally (sign in for cloud sync)",
    dialogTitle: "Add Custom Daily Dhikr",
    dialogDesc: "Create a personal remembrance item with your own daily target.",
    fieldTitle: "Title",
    fieldTitlePlaceholder: "e.g. Ya Hayyu Ya Qayyum",
    fieldArabic: "Arabic (optional)",
    fieldArabicPlaceholder: "يَا حَيُّ يَا قَيُّومُ",
    fieldTranslit: "Transliteration (optional)",
    fieldTranslitPlaceholder: "Ya Hayyu Ya Qayyum",
    fieldTarget: "Daily Target",
    saveButton: "Add Dhikr",
    cancelButton: "Cancel",
    addedToast: "Dhikr added",
    titleRequired: "Please enter a title.",
  },
};

export function DailyDhikrTracker() {
  const { language } = useLanguage();
  const langKey = language === "en" ? "en" : "de";
  const c = content[langKey];
  const { toast } = useToast();
  const [user] = useAuthState(auth);

  const [dateKey, setDateKey] = useState<string>("");
  const [record, setRecord] = useState<DailyDhikrRecord>(() =>
    recalculateRecord("", [])
  );

  // Add custom Dhikr modal state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customArabic, setCustomArabic] = useState("");
  const [customTranslit, setCustomTranslit] = useState("");
  const [customTarget, setCustomTarget] = useState("33");

  useEffect(() => {
    setDateKey(getTodayDateKey());
  }, []);

  useEffect(() => {
    if (!dateKey) return;
    const unsub = subscribeToDailyDhikrProgress(user?.uid, dateKey, setRecord);
    return () => unsub();
  }, [user?.uid, dateKey]);

  const summary = useMemo(() => computeDhikrSummary(record), [record]);

  const persist = async (nextItems: DailyDhikrItem[]) => {
    const targetDate = dateKey || getTodayDateKey();
    const updated = recalculateRecord(targetDate, nextItems);
    setRecord(updated);
    await saveDailyDhikrProgress(user?.uid, updated);
  };

  const handleIncrement = (id: string, delta: number) => {
    const nextItems = record.items.map((item) =>
      item.id === id ? { ...item, count: item.count + delta } : item
    );
    persist(nextItems);
  };

  const handleResetItem = (id: string) => {
    const nextItems = record.items.map((item) =>
      item.id === id ? { ...item, count: 0 } : item
    );
    persist(nextItems);
  };

  const handleDeleteCustom = (id: string) => {
    const nextItems = record.items.filter((item) => item.id !== id);
    persist(nextItems);
  };

  const handleResetAllToday = async () => {
    const nextItems = record.items.map((item) => ({ ...item, count: 0 }));
    await persist(nextItems);
    toast({ title: c.resetDayDone });
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customTitle.trim();
    if (!trimmed) {
      toast({ title: c.titleRequired, variant: "destructive" });
      return;
    }

    const parsedTarget = Math.max(1, Math.min(10000, Number(customTarget) || 33));
    const newItem: DailyDhikrItem = {
      id: `custom-${Date.now()}`,
      titleDe: trimmed,
      titleEn: trimmed,
      arabic: customArabic.trim(),
      transliteration: customTranslit.trim(),
      target: parsedTarget,
      count: 0,
      isCustom: true,
    };

    await persist([...record.items, newItem]);
    setCustomTitle("");
    setCustomArabic("");
    setCustomTranslit("");
    setCustomTarget("33");
    setDialogOpen(false);
    toast({ title: c.addedToast, description: trimmed });
  };

  return (
    <section aria-labelledby="daily-adhkar-tracker-heading" className="space-y-6">
      {/* Header & Summary Strip */}
      <Card className="border-border shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <CardTitle id="daily-adhkar-tracker-heading" className="text-2xl font-bold">
                {c.title}
              </CardTitle>
              <CardDescription className="mt-1">{c.subtitle}</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="min-h-[44px] px-4 whitespace-nowrap">
                    <Plus className="mr-1.5 h-4 w-4" />
                    {c.addCustom}
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>{c.dialogTitle}</DialogTitle>
                    <DialogDescription>{c.dialogDesc}</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateCustom} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="custom-dhikr-title">{c.fieldTitle}</Label>
                      <Input
                        id="custom-dhikr-title"
                        value={customTitle}
                        onChange={(e) => setCustomTitle(e.target.value)}
                        placeholder={c.fieldTitlePlaceholder}
                        maxLength={120}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="custom-dhikr-arabic">{c.fieldArabic}</Label>
                      <Input
                        id="custom-dhikr-arabic"
                        value={customArabic}
                        onChange={(e) => setCustomArabic(e.target.value)}
                        placeholder={c.fieldArabicPlaceholder}
                        className="text-right font-quranic text-lg"
                        maxLength={500}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="custom-dhikr-translit">{c.fieldTranslit}</Label>
                      <Input
                        id="custom-dhikr-translit"
                        value={customTranslit}
                        onChange={(e) => setCustomTranslit(e.target.value)}
                        placeholder={c.fieldTranslitPlaceholder}
                        maxLength={200}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="custom-dhikr-target">{c.fieldTarget}</Label>
                      <Input
                        id="custom-dhikr-target"
                        type="number"
                        min={1}
                        max={10000}
                        value={customTarget}
                        onChange={(e) => setCustomTarget(e.target.value)}
                        className="tabular-nums"
                      />
                    </div>
                    <DialogFooter className="gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setDialogOpen(false)}
                      >
                        {c.cancelButton}
                      </Button>
                      <Button type="submit">{c.saveButton}</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetAllToday}
                className="min-h-[44px] px-4 whitespace-nowrap"
              >
                <RotateCcw className="mr-1.5 h-4 w-4" />
                {c.resetDay}
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 divide-x divide-border border border-border rounded-lg bg-muted/20">
            <div className="p-3 sm:p-4">
              <p className="text-xs text-muted-foreground">{c.completedLabel}</p>
              <p className="text-xl sm:text-2xl font-bold tabular-nums mt-0.5">
                {summary.completedCount} / {summary.totalItems}
              </p>
            </div>
            <div className="p-3 sm:p-4">
              <p className="text-xs text-muted-foreground">{c.totalLabel}</p>
              <p className="text-xl sm:text-2xl font-bold tabular-nums mt-0.5">
                {summary.totalCount.toLocaleString()}
              </p>
            </div>
            <div className="p-3 sm:p-4">
              <p className="text-xs text-muted-foreground">{c.dailyGoalRate}</p>
              <p className="text-xl sm:text-2xl font-bold tabular-nums text-primary mt-0.5">
                {summary.completionRate}%
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Progress value={summary.completionRate} className="h-2.5" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span className="tabular-nums">{dateKey}</span>
              <span>{user ? c.syncCloud : c.syncLocal}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Interactive Adhkar Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {record.items.map((item) => {
          const pct = Math.min(100, Math.round((item.count / item.target) * 100));
          const isComplete = item.count >= item.target;
          const displayTitle = langKey === "de" ? item.titleDe : item.titleEn;

          return (
            <Card
              key={item.id}
              className={cn(
                "flex flex-col justify-between transition-colors",
                isComplete
                  ? "border-emerald-500/60 bg-emerald-500/5"
                  : "border-border"
              )}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <CardTitle className="text-lg leading-snug">{displayTitle}</CardTitle>
                    {item.transliteration && (
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        {item.transliteration}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {isComplete && (
                      <span
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
                        aria-label={c.completedText}
                      >
                        <Check className="h-4 w-4" />
                        {c.completedText}
                      </span>
                    )}
                    {item.isCustom && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteCustom(item.id)}
                        aria-label={c.deleteItem}
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
                {item.arabic && (
                  <p className="text-2xl font-quranic text-right text-primary pt-2 leading-relaxed">
                    {item.arabic}
                  </p>
                )}
              </CardHeader>

              <CardContent className="space-y-4 pt-0">
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-bold font-mono tabular-nums">
                      {item.count}
                      <span className="text-sm font-normal text-muted-foreground">
                        {" "}
                        / {item.target}
                      </span>
                    </span>
                    <span className="text-xs font-mono tabular-nums text-muted-foreground">
                      {pct}%
                    </span>
                  </div>
                  <Progress value={pct} className="h-2" />
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    onClick={() => handleIncrement(item.id, 1)}
                    className="flex-1 min-h-[48px] text-base font-semibold active:scale-[0.98] transition-transform"
                    variant={isComplete ? "secondary" : "default"}
                  >
                    {c.tapToCount}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleIncrement(item.id, 5)}
                    className="min-h-[48px] min-w-[52px] font-mono tabular-nums"
                  >
                    {c.plusFive}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleResetItem(item.id)}
                    aria-label={c.resetItem}
                    title={c.resetItem}
                    className="min-h-[48px] min-w-[44px] text-muted-foreground"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
