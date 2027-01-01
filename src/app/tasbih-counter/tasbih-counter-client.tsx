"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import { DhikrTracker } from "@/components/dhikr/dhikr-tracker";

const STORAGE_KEY = "nejat_tasbih_classic_v1";

const content = {
  de: {
    pageTitle: "Digitaler Tasbih-Zähler",
    pageDescription:
      "Zähle dein Dhikr und deine Lobpreisungen mit automatischer Speicherung.",
    reset: "Zurücksetzen",
    target: "Ziel",
    rounds: "Runden",
    total: "Gesamt",
    tapHint: "Tippen oder Leertaste drücken",
    openDailyTracker: "Zum täglichen Adhkar-Tracker",
    tabClassic: "Digitaler Tasbih",
    tabTracker: "Täglicher Adhkar-Tracker",
  },
  en: {
    pageTitle: "Digital Tasbih Counter",
    pageDescription:
      "Count your dhikr and praises with automatic local progress saving.",
    reset: "Reset",
    target: "Target",
    rounds: "Rounds",
    total: "Total",
    tapHint: "Tap circle or press Space",
    openDailyTracker: "Open Daily Adhkar Tracker",
    tabClassic: "Digital Tasbih",
    tabTracker: "Daily Adhkar Tracker",
  },
};

export default function TasbihCounterClientPage() {
  const { language } = useLanguage();
  const c = content[language === "en" ? "en" : "de"];
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(33);
  const [rounds, setRounds] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [animate, setAnimate] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.target === "number" && [33, 99, 100].includes(parsed.target)) {
          setTarget(parsed.target);
        }
        if (typeof parsed.count === "number" && parsed.count >= 0) {
          setCount(parsed.count);
        }
        if (typeof parsed.rounds === "number" && parsed.rounds >= 0) {
          setRounds(parsed.rounds);
        }
        if (typeof parsed.totalCount === "number" && parsed.totalCount >= 0) {
          setTotalCount(parsed.totalCount);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ count, target, rounds, totalCount })
      );
    } catch {
      // ignore storage errors
    }
  }, [count, target, rounds, totalCount, hydrated]);

  const handleCount = useCallback(() => {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(15);
    }
    setTotalCount((prev) => prev + 1);
    setCount((prev) => {
      const next = prev + 1;
      if (next >= target) {
        setRounds((r) => r + 1);
        setAnimate(true);
        if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
          navigator.vibrate([30, 40, 30]);
        }
        setTimeout(() => setAnimate(false), 350);
        return 0;
      }
      return next;
    });
  }, [target]);

  const handleTargetChange = (value: string) => {
    if (!value) return;
    const nextTarget = Number(value);
    setTarget(nextTarget);
    setCount((prev) => (prev >= nextTarget ? prev % nextTarget : prev));
  };

  const handleReset = () => {
    setCount(0);
    setRounds(0);
    setTotalCount(0);
  };

  const progressPct = Math.min(100, Math.round((count / target) * 100));

  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 flex-grow flex flex-col items-center">
      <div className="w-full max-w-5xl">
        <Tabs defaultValue="tracker" className="w-full space-y-8">
          <div className="flex justify-center">
            <TabsList className="grid grid-cols-2 w-full max-w-md h-11 p-1 bg-muted/60 border border-border rounded-xl">
              <TabsTrigger
                value="tracker"
                className="rounded-lg text-sm font-semibold data-[state=active]:bg-background data-[state=active]:shadow-xs"
              >
                {c.tabTracker}
              </TabsTrigger>
              <TabsTrigger
                value="classic"
                className="rounded-lg text-sm font-semibold data-[state=active]:bg-background data-[state=active]:shadow-xs"
              >
                {c.tabClassic}
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Tab 1: Full Daily Adhkar Tracker */}
          <TabsContent value="tracker" className="focus-visible:outline-none">
            <DhikrTracker />
          </TabsContent>

          {/* Tab 2: Classic Free-form Tasbih Counter */}
          <TabsContent
            value="classic"
            className="flex flex-col items-center justify-center max-w-md mx-auto focus-visible:outline-none pt-2"
          >
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-3xl font-bold">{c.pageTitle}</CardTitle>
              <CardDescription className="text-base">
                {c.pageDescription}
              </CardDescription>
            </CardHeader>

            <div className="mb-4 mt-2 flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">{c.target}:</span>
              <ToggleGroup
                type="single"
                value={target.toString()}
                onValueChange={handleTargetChange}
              >
                <ToggleGroupItem value="33" aria-label="Set target to 33">
                  33
                </ToggleGroupItem>
                <ToggleGroupItem value="99" aria-label="Set target to 99">
                  99
                </ToggleGroupItem>
                <ToggleGroupItem value="100" aria-label="Set target to 100">
                  100
                </ToggleGroupItem>
              </ToggleGroup>
            </div>

            <div className="grid grid-cols-2 gap-3 w-full max-w-xs mb-2">
              <div className="rounded-xl border border-border bg-card px-3 py-2 text-center">
                <p className="text-xs text-muted-foreground">{c.rounds}</p>
                <p className="text-xl font-bold tabular-nums text-primary">{rounds}</p>
              </div>
              <div className="rounded-xl border border-border bg-card px-3 py-2 text-center">
                <p className="text-xs text-muted-foreground">{c.total}</p>
                <p className="text-xl font-bold tabular-nums text-foreground">{totalCount}</p>
              </div>
            </div>

            <div className="relative w-64 h-64 my-6">
              <svg
                className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                viewBox="0 0 100 100"
                aria-hidden="true"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="47"
                  fill="none"
                  stroke="hsl(var(--border))"
                  strokeWidth="3"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="47"
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 47}
                  strokeDashoffset={2 * Math.PI * 47 * (1 - progressPct / 100)}
                  className="transition-all duration-150"
                />
              </svg>
              <button
                type="button"
                onClick={handleCount}
                className={cn(
                  "w-full h-full rounded-full flex flex-col items-center justify-center select-none transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  "bg-muted/70 text-foreground shadow-inner",
                  "hover:bg-accent active:scale-95 active:bg-primary/20",
                  animate && "bg-primary text-primary-foreground scale-105"
                )}
                aria-label={`${count} / ${target}`}
              >
                <span className="text-7xl font-mono font-bold tabular-nums leading-none">
                  {count}
                </span>
                <span
                  className={cn(
                    "text-sm font-mono mt-2",
                    animate ? "text-primary-foreground/90" : "text-muted-foreground"
                  )}
                >
                  / {target}
                </span>
              </button>
            </div>

            <p className="text-xs text-muted-foreground mb-4">{c.tapHint}</p>

            <Button
              variant="outline"
              className="w-48 h-10 gap-2"
              onClick={handleReset}
            >
              <RotateCcw className="h-4 w-4" /> {c.reset}
            </Button>

            <Button variant="link" asChild className="mt-4">
              <Link href="/dhikr-tracker">{c.openDailyTracker}</Link>
            </Button>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
