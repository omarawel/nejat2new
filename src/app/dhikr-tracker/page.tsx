"use client";

import React from "react";
import { DhikrTracker } from "@/components/dhikr/dhikr-tracker";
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
  const { language } = useLanguage();
  const c = content[language === "en" ? "en" : "de"];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
      <div>
      </div>

      <DhikrTracker />
    </div>
  );
}
