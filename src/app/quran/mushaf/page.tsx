import type { Metadata } from "next";
import { Suspense } from "react";
import { Amiri_Quran } from "next/font/google";
import { Loader2 } from "lucide-react";
import { MushafReader } from "@/components/quran/mushaf-reader";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

const amiriQuran = Amiri_Quran({
  weight: "400",
  subsets: ["arabic"],
  display: "swap",
  variable: "--font-mushaf",
});

export const metadata: Metadata = buildPageMetadata({
  title: "Mushaf – Reiner Arabischer Koran (30 Juz · 604 Seiten · Audio)",
  description:
    "Lies den Heiligen Koran im klassischen arabischen Madani-Mushaf ganz ohne Übersetzung über alle 30 Juz und 604 Seiten, mit beliebten Qari-Rezitatoren und Lesezeichen.",
  path: "/quran/mushaf",
  keywords: [
    "Mushaf online lesen",
    "Koran Arabisch ohne Übersetzung",
    "Madani Mushaf 604 Seiten",
    "30 Juz Koran Arabisch",
    "Arabic Quran Mushaf online",
    "Pure Arabic Quran 30 Juz",
    "Quran Qari audio recitation",
    "Nejat Pro Mushaf",
  ],
});

export default function MushafPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Startseite", path: "/" },
    { name: "Heiliger Koran", path: "/quran" },
    { name: "Mushaf (Arabisch · 30 Juz)", path: "/quran/mushaf" },
  ]);

  return (
    <div className={`${amiriQuran.variable} min-h-[calc(100vh-64px)]`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Suspense
        fallback={
          <div className="min-h-[60vh] flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <MushafReader />
      </Suspense>
    </div>
  );
}
