"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Wand2, Loader2, AlertTriangle, BookOpen, Copy, Check } from "lucide-react";
import { useAuthState } from "react-firebase-hooks/auth";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useLanguage } from "@/components/language-provider";
import { auth } from "@/lib/firebase";
import {
  checkAndDecrementQuota,
  canAccessFeature,
  getUserQuota,
  type UserQuota,
} from "@/lib/user-usage";
import { UpgradeInlineAlert } from "@/components/upgrade-inline-alert";
import { findQuranVerses } from "@/ai/flows/find-quran-verses";
import type { FoundQuranVerse } from "@/ai/flows/find-quran-verses-types";

const content = {
  de: {
    pageTitle: "KI Vers-Finder",
    pageDescription:
      "Finde Koranverse, indem du ihre Bedeutung beschreibst oder ein Stichwort eingibst.",
    searchPlaceholder:
      "Beschreibe einen Vers oder ein Thema...\nz. B. 'Der Vers über Geduld bei Prüfungen' oder 'Verse über Dankbarkeit'",
    findVerse: "Verse finden",
    findingVerse: "Verse werden gesucht...",
    resultsTitle: "Gefundene Verse",
    resultsPlaceholder:
      "Die gefundenen Verse und ihre Erklärungen werden hier angezeigt.",
    errorTitle: "Fehler",
    errorFinding: "Fehler beim Finden der Verse. Bitte versuche es erneut.",
    proFeature: "Diese Funktion ist für Pro-Abonnenten verfügbar.",
    upgradeButton: "Jetzt upgraden",
    loginRequired: "Anmeldung erforderlich",
    loginToUse: "Bitte melde dich an, um diese Funktion zu nutzen.",
    loginButton: "Anmelden",
    openSurah: "Sure im Koran öffnen",
    copy: "Kopieren",
    copied: "Kopiert",
  },
  en: {
    pageTitle: "AI Verse Finder",
    pageDescription:
      "Find Quranic verses by describing their meaning or entering a keyword.",
    searchPlaceholder:
      "Describe a verse or topic...\ne.g., 'The verse about patience during hardship' or 'verses about gratitude'",
    findVerse: "Find Verses",
    findingVerse: "Finding verses...",
    resultsTitle: "Found Verses",
    resultsPlaceholder:
      "The verses and explanations found by AI will be displayed here.",
    errorTitle: "Error",
    errorFinding: "Error finding verses. Please try again.",
    proFeature: "This feature is available for Pro subscribers.",
    upgradeButton: "Upgrade Now",
    loginRequired: "Login Required",
    loginToUse: "Please log in to use this feature.",
    loginButton: "Sign In",
    openSurah: "Open Surah in Quran",
    copy: "Copy",
    copied: "Copied",
  },
};

export default function VerseFinderPage() {
  const { language } = useLanguage();
  const langKey = language === "en" ? "en" : "de";
  const c = content[langKey];

  const [user, authLoading] = useAuthState(auth);
  const [hasAccess, setHasAccess] = useState(false);
  const [loadingAccess, setLoadingAccess] = useState(true);
  const [quota, setQuota] = useState<UserQuota | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [description, setDescription] = useState("");
  const [results, setResults] = useState<FoundQuranVerse[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading) {
      canAccessFeature(user?.uid || null, "verse_finder").then((access) => {
        setHasAccess(access);
        setLoadingAccess(false);
      });
      getUserQuota(user?.uid || null).then(setQuota);
    }
  }, [user, authLoading]);

  const handleFindVerse = async () => {
    const trimmed = description.trim();
    if (!trimmed) return;
    setIsLoading(true);
    setError(null);
    setResults(null);

    const quotaResult = await checkAndDecrementQuota(user?.uid || null);
    if (!quotaResult.success) {
      setQuota(quotaResult.quota);
      setIsLoading(false);
      return;
    }
    setQuota(quotaResult.quota);

    try {
      const response = await findQuranVerses({
        query: trimmed,
        language: langKey,
      });
      if (response?.verses && response.verses.length > 0) {
        setResults(response.verses);
      } else {
        setError(c.errorFinding);
      }
    } catch (err) {
      console.error("AI Verse Finder error:", err);
      setError(c.errorFinding);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyVerse = async (verse: FoundQuranVerse, idx: number) => {
    const text = `${verse.reference}\n${verse.arabic}\n"${verse.translation}"`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  const canSubmit = quota ? quota.remaining > 0 : true;

  const renderContent = () => {
    if (authLoading || loadingAccess) {
      return (
        <div className="flex-grow flex items-center justify-center mt-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      );
    }

    if (!user) {
      return (
        <Card className="max-w-md text-center mx-auto mt-12">
          <CardHeader>
            <CardTitle>{c.loginRequired}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">{c.loginToUse}</p>
            <Button asChild>
              <Link href="/login">{c.loginButton}</Link>
            </Button>
          </CardContent>
        </Card>
      );
    }

    if (!hasAccess) {
      return (
        <Card className="max-w-md text-center mx-auto mt-12">
          <CardHeader>
            <CardTitle>{c.proFeature}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">{c.proFeature}</p>
            <Button asChild>
              <Link href="/subscribe">{c.upgradeButton}</Link>
            </Button>
          </CardContent>
        </Card>
      );
    }

    return (
      <>
        <Card>
          <CardHeader className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-primary">
              {c.pageTitle}
            </h1>
            <CardDescription className="text-base sm:text-lg">
              {c.pageDescription}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder={c.searchPlaceholder}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isLoading}
            />
            <UpgradeInlineAlert quota={quota} isLoggedIn={!!user} />
            <Button
              className="w-full"
              disabled={isLoading || !description.trim() || !canSubmit}
              onClick={handleFindVerse}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {c.findingVerse}
                </>
              ) : (
                <>
                  <Wand2 className="mr-2 h-4 w-4" />
                  {c.findVerse}
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {(isLoading || results || error) && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>{c.resultsTitle}</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading && (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              )}
              {error && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>{c.errorTitle}</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {results && results.length > 0 ? (
                <div className="space-y-4">
                  {results.map((verse, idx) => (
                    <div
                      key={`${verse.surahNumber}-${verse.ayahNumber}-${idx}`}
                      className="rounded-xl border border-border bg-muted/20 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge variant="secondary" className="font-semibold">
                          {verse.reference}
                        </Badge>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => void handleCopyVerse(verse, idx)}
                            className="h-8 px-2.5 text-xs"
                          >
                            {copiedIdx === idx ? (
                              <Check className="mr-1.5 h-3.5 w-3.5 text-primary" />
                            ) : (
                              <Copy className="mr-1.5 h-3.5 w-3.5" />
                            )}
                            {copiedIdx === idx ? c.copied : c.copy}
                          </Button>
                          <Button asChild variant="outline" size="sm" className="h-8 px-2.5 text-xs">
                            <Link href={`/quran?surah=${verse.surahNumber}`}>
                              <BookOpen className="mr-1.5 h-3.5 w-3.5" />
                              {c.openSurah}
                            </Link>
                          </Button>
                        </div>
                      </div>
                      <p
                        dir="rtl"
                        className="text-2xl font-quranic text-right leading-relaxed text-foreground"
                      >
                        {verse.arabic}
                      </p>
                      <p className="text-base text-foreground/90">
                        &ldquo;{verse.translation}&rdquo;
                      </p>
                      <p className="text-sm text-muted-foreground border-t border-border/60 pt-2">
                        {verse.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                !isLoading &&
                !error && (
                  <div className="p-4 text-center border-2 border-dashed rounded-lg text-muted-foreground">
                    {c.resultsPlaceholder}
                  </div>
                )
              )}
            </CardContent>
          </Card>
        )}
      </>
    );
  };

  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 flex-grow">
      <div className="w-full max-w-2xl mx-auto">{renderContent()}</div>
    </div>
  );
}
