"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AdBanner } from "@/components/ad-banner";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import { DhikrTracker } from "@/components/dhikr/dhikr-tracker";

const content = {
  de: {
    pageTitle: "Digitaler Tasbih-Zähler",
    pageDescription:
      "Zähle dein Dhikr und deine Lobpreisungen mit diesem einfachen Werkzeug.",
    backToFeatures: "Zurück zu den Funktionen",
    reset: "Zurücksetzen",
    target: "Ziel",
    openDailyTracker: "Zum täglichen Adhkar-Tracker",
    tabClassic: "Digitaler Tasbih",
    tabTracker: "Täglicher Adhkar-Tracker",
  },
  en: {
    pageTitle: "Digital Tasbih Counter",
    pageDescription: "Count your dhikr and praises with this simple tool.",
    backToFeatures: "Back to Features",
    reset: "Reset",
    target: "Target",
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
  const [animate, setAnimate] = useState(false);
  const router = useRouter();

  const handleCount = () => {
    const newCount = count + 1;
    if (newCount >= target) {
      setCount(0);
      setAnimate(true);
      setTimeout(() => setAnimate(false), 300);
    } else {
      setCount(newCount);
    }
  };

  const handleReset = () => {
    setCount(0);
  };

  return (
    <div className="container mx-auto px-4 py-8 flex-grow flex flex-col items-center">
      <div className="w-full max-w-5xl">
        <Button
          variant="ghost"
          className="mb-6 self-start gap-2"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-4 w-4" />
          {c.backToFeatures}
        </Button>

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
            className="flex flex-col items-center justify-center max-w-md mx-auto focus-visible:outline-none pt-4"
          >
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-3xl font-bold">{c.pageTitle}</CardTitle>
              <CardDescription className="text-base">
                {c.pageDescription}
              </CardDescription>
            </CardHeader>

            <div className="mb-6 mt-2">
              <ToggleGroup
                type="single"
                defaultValue="33"
                value={target.toString()}
                onValueChange={(value) => {
                  if (value) setTarget(Number(value));
                }}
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

            <div className="w-64 h-64 my-6">
              <button
                type="button"
                onClick={handleCount}
                className={cn(
                  "w-full h-full rounded-full flex items-center justify-center select-none transition-all duration-200 outline-none",
                  "bg-muted text-foreground shadow-inner",
                  "hover:bg-accent active:scale-95 active:bg-primary/20",
                  animate && "bg-primary text-primary-foreground scale-105"
                )}
                style={{
                  boxShadow: "inset 0 6px 12px rgba(0,0,0,0.1)",
                }}
                aria-label={`Count: ${count} of ${target}`}
              >
                <span className="text-7xl font-mono font-bold">{count}</span>
              </button>
            </div>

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

        <div className="w-full mt-12">
          <AdBanner slotId="tasbih-counter-bottom" />
        </div>
      </div>
    </div>
  );
}
