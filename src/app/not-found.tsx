"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, Home, Newspaper } from "lucide-react";
import { useLanguage } from "@/components/language-provider";

export default function NotFound() {
  const { language } = useLanguage();
  const isDe = language !== "en";

  return (
    <div
      data-page-type="not-found"
      className="container mx-auto px-3 py-6 sm:px-4 sm:py-8 flex items-center justify-center min-h-[calc(100dvh-10rem)] md:min-h-[calc(100dvh-6rem)]"
    >
      <Card className="max-w-lg w-full text-center">
        <CardHeader>
          <p className="text-sm font-semibold text-primary tracking-wider uppercase">404</p>
          <CardTitle className="text-3xl mt-1">
            {isDe ? "Seite nicht gefunden" : "Page Not Found"}
          </CardTitle>
          <CardDescription className="text-base mt-2">
            {isDe
              ? "Die angeforderte Seite existiert nicht oder wurde verschoben. Entdecke unsere Wissensartikel, den Koran oder kehre zur Startseite zurück."
              : "The requested page does not exist or has been moved. Explore our knowledge articles, the Quran, or return to the homepage."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap justify-center gap-3 pt-2">
          <Button asChild>
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              {isDe ? "Zur Startseite" : "Go Home"}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/blog">
              <Newspaper className="mr-2 h-4 w-4" />
              {isDe ? "Wissensmagazin" : "Knowledge Journal"}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/quran">
              <BookOpen className="mr-2 h-4 w-4" />
              {isDe ? "Heiliger Koran" : "Holy Quran"}
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
