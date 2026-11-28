"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, BookOpen } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import type { HatimGroup } from "@/lib/hatim";
import type { LastReadProgress, ReadingMilestones } from "@/lib/progress";
import type { DailyDhikrRecord } from "@/lib/dhikr-progress";
import { computeDhikrSummary } from "@/lib/dhikr-progress";

interface ProgressOverviewWidgetProps {
  userHatimGroups: HatimGroup[];
  allHatimGroups: HatimGroup[];
  lastReadProgress: LastReadProgress;
  milestones: ReadingMilestones;
  favoritesCount: number;
  dhikrRecord: DailyDhikrRecord;
  userIdentifiers: string[];
}

const content = {
  de: {
    title: "Fortschrittsübersicht",
    subtitle:
      "Abschlussrate deiner aktiven Hatim-Gruppen und deiner täglichen Lese- & Dhikr-Meilensteine.",
    tabMilestones: "Meilensteine",
    tabHatim: "Hatim-Gruppen",
    kpiHatim: "Aktive Hatims",
    kpiAdhkar: "Tägliche Adhkar",
    kpiQuran: "Koran-Fortschritt",
    kpiStudied: "Lern-Meilensteine",
    hatimCommunityHint: "Community-Gruppen",
    hatimYourHint: "Deine Gruppen",
    juzUnit: "Juz",
    surahUnit: "Suren",
    adhkarUnit: "Adhkar",
    favsUnit: "Favoriten",
    labelHatim: "Hatim",
    labelAdhkar: "Adhkar",
    labelQuran: "Koran",
    labelHadith: "Hadith",
    labelHisnul: "Hisnul",
    completionLabel: "Fortschritt",
    yourShareLabel: "Dein Anteil",
    emptyHatimTitle: "Noch keine aktiven Hatim-Gruppen",
    emptyHatimDesc:
      "Tritt einer gemeinschaftlichen Hatim-Gruppe bei oder starte eine neue Gruppe für alle 30 Juz.",
    joinHatimCta: "Zum Hatim",
    openDhikrCta: "Adhkar tracken",
  },
  en: {
    title: "Progress Overview",
    subtitle:
      "Completion rate of your active Hatim groups and daily reading & Adhkar milestones.",
    tabMilestones: "Milestones",
    tabHatim: "Hatim Groups",
    kpiHatim: "Active Hatims",
    kpiAdhkar: "Daily Adhkar",
    kpiQuran: "Quran Milestone",
    kpiStudied: "Study Milestones",
    hatimCommunityHint: "Community groups",
    hatimYourHint: "Your groups",
    juzUnit: "Juz",
    surahUnit: "Surahs",
    adhkarUnit: "Adhkar",
    favsUnit: "Favorites",
    labelHatim: "Hatim",
    labelAdhkar: "Adhkar",
    labelQuran: "Quran",
    labelHadith: "Hadith",
    labelHisnul: "Hisnul",
    completionLabel: "Completion",
    yourShareLabel: "Your share",
    emptyHatimTitle: "No active Hatim groups yet",
    emptyHatimDesc:
      "Join a communal Hatim reading group or start a new one across all 30 Juz.",
    joinHatimCta: "Open Hatim",
    openDhikrCta: "Track Adhkar",
  },
};

const chartConfig = {
  completion: {
    label: "Completion",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

const BAR_COLORS = [
  "hsl(var(--primary))",
  "#16a34a",
  "#2563eb",
  "#d97706",
  "#0d9488",
];

export function ProgressOverviewWidget({
  userHatimGroups,
  allHatimGroups,
  lastReadProgress,
  milestones,
  favoritesCount,
  dhikrRecord,
  userIdentifiers,
}: ProgressOverviewWidgetProps) {
  const { language } = useLanguage();
  const langKey = language === "en" ? "en" : "de";
  const c = content[langKey];

  const [viewMode, setViewMode] = useState<"milestones" | "hatim">("milestones");
  const [chartMounted, setChartMounted] = useState(false);

  useEffect(() => {
    setChartMounted(true);
  }, []);

  const activeGroups = useMemo(() => {
    const base = userHatimGroups.length > 0 ? userHatimGroups : allHatimGroups;
    return base.filter((group) => {
      const assigned = group.juzs.filter((j) => j.assignedTo !== null).length;
      return assigned < 30 || userHatimGroups.some((ug) => ug.id === group.id);
    });
  }, [userHatimGroups, allHatimGroups]);

  const hatimStats = useMemo(() => {
    if (activeGroups.length === 0) {
      return { avgCompletion: 0, totalAssigned: 0, totalCapacity: 0, yourJuz: 0 };
    }
    const idSet = new Set(userIdentifiers.filter(Boolean).map((s) => s.toLowerCase()));
    let totalAssigned = 0;
    let yourJuz = 0;
    activeGroups.forEach((group) => {
      group.juzs.forEach((juz) => {
        if (juz.assignedTo) {
          totalAssigned += 1;
          if (idSet.has(juz.assignedTo.toLowerCase())) {
            yourJuz += 1;
          }
        }
      });
    });
    const totalCapacity = activeGroups.length * 30;
    const avgCompletion = Math.round((totalAssigned / totalCapacity) * 100);
    return { avgCompletion, totalAssigned, totalCapacity, yourJuz };
  }, [activeGroups, userIdentifiers]);

  const dhikrSummary = useMemo(() => computeDhikrSummary(dhikrRecord), [dhikrRecord]);

  const quranCount = useMemo(() => {
    const uniqueCount = milestones.quranSurahsRead.length;
    const lastSurah = lastReadProgress.quran?.surah || 0;
    return Math.max(uniqueCount, lastSurah > 0 ? 1 : 0);
  }, [milestones.quranSurahsRead.length, lastReadProgress.quran?.surah]);

  const quranPct = useMemo(() => {
    const lastSurah = lastReadProgress.quran?.surah || 0;
    const progressBasis = Math.max(lastSurah, milestones.quranSurahsRead.length);
    return Math.min(100, Math.round((progressBasis / 114) * 100));
  }, [lastReadProgress.quran?.surah, milestones.quranSurahsRead.length]);

  const hadithCount = useMemo(() => {
    return Math.max(
      milestones.hadithsRead.length,
      lastReadProgress.hadith?.hadithNumber ? 1 : 0
    );
  }, [milestones.hadithsRead.length, lastReadProgress.hadith?.hadithNumber]);

  const hisnulCount = useMemo(() => {
    return Math.max(
      milestones.hisnulChaptersRead.length,
      lastReadProgress.hisnul_muslim?.chapterId ? 1 : 0
    );
  }, [milestones.hisnulChaptersRead.length, lastReadProgress.hisnul_muslim?.chapterId]);

  const milestoneChartData = useMemo(() => {
    const hadithPct = Math.min(100, Math.round((hadithCount / 20) * 100));
    const hisnulPct = Math.min(100, Math.round((hisnulCount / 25) * 100));

    return [
      {
        name: c.labelHatim,
        completion: hatimStats.avgCompletion,
        detail: `${hatimStats.totalAssigned}/${hatimStats.totalCapacity || 30} ${c.juzUnit}`,
      },
      {
        name: c.labelAdhkar,
        completion: dhikrSummary.completionRate,
        detail: `${dhikrSummary.completedCount}/${dhikrSummary.totalItems} ${c.adhkarUnit}`,
      },
      {
        name: c.labelQuran,
        completion: quranPct,
        detail: `${lastReadProgress.quran?.surah || quranCount}/114 ${c.surahUnit}`,
      },
      {
        name: c.labelHadith,
        completion: hadithPct,
        detail: `${hadithCount}/20`,
      },
      {
        name: c.labelHisnul,
        completion: hisnulPct,
        detail: `${hisnulCount}/25`,
      },
    ];
  }, [
    c,
    hatimStats,
    dhikrSummary,
    quranPct,
    quranCount,
    lastReadProgress.quran?.surah,
    hadithCount,
    hisnulCount,
  ]);

  const hatimChartData = useMemo(() => {
    const idSet = new Set(userIdentifiers.filter(Boolean).map((s) => s.toLowerCase()));
    return activeGroups.slice(0, 6).map((group) => {
      const assigned = group.juzs.filter((j) => j.assignedTo !== null).length;
      const yours = group.juzs.filter(
        (j) => j.assignedTo && idSet.has(j.assignedTo.toLowerCase())
      ).length;
      const pct = Math.round((assigned / 30) * 100);
      const shortTitle =
        group.title.length > 16 ? `${group.title.slice(0, 15)}…` : group.title;
      return {
        name: shortTitle,
        fullTitle: group.title,
        completion: pct,
        detail: `${assigned}/30 ${c.juzUnit} (${c.yourShareLabel}: ${yours})`,
      };
    });
  }, [activeGroups, userIdentifiers, c.juzUnit, c.yourShareLabel]);

  const activeChartData =
    viewMode === "milestones" ? milestoneChartData : hatimChartData;

  return (
    <Card className="border-border shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2 text-xl font-bold">
              <BarChart3 className="h-5 w-5 text-primary" />
              {c.title}
            </CardTitle>
            <CardDescription className="mt-1">{c.subtitle}</CardDescription>
          </div>
          <div
            role="tablist"
            aria-label={c.title}
            className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-1 self-start md:self-auto shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "milestones"}
              onClick={() => setViewMode("milestones")}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === "milestones"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {c.tabMilestones}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "hatim"}
              onClick={() => setViewMode("hatim")}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === "hatim"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {c.tabHatim}
            </button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-border border border-border rounded-lg bg-muted/20">
          <div className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">
              {c.kpiHatim} •{" "}
              <span>
                {userHatimGroups.length > 0 ? c.hatimYourHint : c.hatimCommunityHint}
              </span>
            </p>
            <p className="text-2xl font-bold tabular-nums mt-0.5 text-primary">
              {hatimStats.avgCompletion}%
            </p>
            <p className="text-xs text-muted-foreground tabular-nums mt-0.5">
              {hatimStats.totalAssigned}/{hatimStats.totalCapacity || 30} {c.juzUnit}
            </p>
          </div>

          <div className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">{c.kpiAdhkar}</p>
            <p className="text-2xl font-bold tabular-nums mt-0.5">
              {dhikrSummary.completionRate}%
            </p>
            <p className="text-xs text-muted-foreground tabular-nums mt-0.5">
              {dhikrSummary.completedCount}/{dhikrSummary.totalItems} {c.adhkarUnit}
            </p>
          </div>

          <div className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">{c.kpiQuran}</p>
            <p className="text-2xl font-bold tabular-nums mt-0.5">{quranPct}%</p>
            <p className="text-xs text-muted-foreground tabular-nums mt-0.5 truncate">
              {lastReadProgress.quran?.surahName
                ? `${lastReadProgress.quran.surahName} (${lastReadProgress.quran.surah}/114)`
                : `${quranCount}/114 ${c.surahUnit}`}
            </p>
          </div>

          <div className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">{c.kpiStudied}</p>
            <p className="text-2xl font-bold tabular-nums mt-0.5">
              {hadithCount + hisnulCount + favoritesCount}
            </p>
            <p className="text-xs text-muted-foreground tabular-nums mt-0.5">
              {favoritesCount} {c.favsUnit} • {hadithCount + hisnulCount} {c.labelHadith}/{c.labelHisnul}
            </p>
          </div>
        </div>

        {/* Chart Area */}
        {viewMode === "hatim" && hatimChartData.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-10 px-4 border border-dashed border-border rounded-lg">
            <BookOpen className="h-8 w-8 text-muted-foreground mb-3" />
            <p className="font-semibold">{c.emptyHatimTitle}</p>
            <p className="text-sm text-muted-foreground max-w-md mt-1">
              {c.emptyHatimDesc}
            </p>
            <Button asChild size="sm" className="mt-4">
              <Link href="/hatim">{c.joinHatimCta}</Link>
            </Button>
          </div>
        ) : !chartMounted ? (
          <div className="h-[260px] w-full rounded-lg bg-muted/20 animate-pulse" />
        ) : (
          <ChartContainer config={chartConfig} className="h-[260px] w-full aspect-auto">
            <BarChart
              data={activeChartData}
              margin={{ top: 12, right: 16, left: -12, bottom: 4 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                interval={0}
              />
              <YAxis
                domain={[0, 100]}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `${val}%`}
                width={44}
              />
              <ChartTooltip
                cursor={{ fill: "hsl(var(--muted) / 0.4)" }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const item = payload[0].payload as {
                    name: string;
                    fullTitle?: string;
                    completion: number;
                    detail: string;
                  };
                  return (
                    <div className="rounded-lg border border-border bg-background px-3 py-2 text-xs shadow-md">
                      <p className="font-semibold text-foreground">
                        {item.fullTitle || item.name}
                      </p>
                      <p className="text-primary font-mono tabular-nums mt-0.5">
                        {c.completionLabel}: {item.completion}%
                      </p>
                      <p className="text-muted-foreground font-mono tabular-nums">
                        {item.detail}
                      </p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="completion" radius={[6, 6, 0, 0]} maxBarSize={56}>
                {activeChartData.map((_, idx) => (
                  <Cell
                    key={`cell-${idx}`}
                    fill={BAR_COLORS[idx % BAR_COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        )}

        {/* Quick Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-border">
          <Button asChild variant="outline" size="sm">
            <Link href="/dhikr">{c.openDhikrCta}</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/hatim">{c.joinHatimCta}</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
