"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DhikrTracker } from "@/components/dhikr/dhikr-tracker";
import { AdBanner } from "@/components/ad-banner";
import { useLanguage } from "@/components/language-provider";

const content = {
  de: {
    back: "Zurück zur Übersicht",
  },
  en: {
    back: "Back to Features",
  },
};

export default function DhikrTrackerPage() {
  const router = useRouter();
  const { language } = useLanguage();
  const c = content[language === "en" ? "en" : "de"];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="mb-4 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{c.back}</span>
        </Button>
      </div>

      <DhikrTracker />

      <div className="pt-8">
        <AdBanner slotId="dhikr-tracker-bottom" />
      </div>
    </div>
  );
}
