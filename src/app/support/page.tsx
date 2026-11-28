"use client"

import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { ArrowLeft, LifeBuoy, HelpCircle, BookOpen, Users, Mail } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";

const content = {
  de: {
    title: "Hilfe & Support",
    subtitle: "Antworten auf häufige Fragen, Anleitungen und direkter Kontakt zum Nejat Pro Team.",
    back: "Zurück",
    helpAndSupport: "Direkter Kontakt & Support",
    helpAndSupportText:
      "Haben Sie Fragen zur Nutzung von Nejat Pro, Anregungen für neue Funktionen oder ein technisches Anliegen? Unser Team hilft Ihnen gerne weiter:",
    supportEmail: "contact@nejatpro.com",
    contactPageText: "Zum Kontaktformular",
    faqTitle: "Häufig gestellte Fragen (FAQ)",
    faqItems: [
      {
        q: "Wie berechnet der Qibla-Kompass die Richtung zur Kaaba?",
        a: "Nach Freigabe Ihres Standorts im Browser bestimmt der Kompass anhand der sphärischen Trigonometrie den exakten Großkreiswinkel von Ihrer Position nach Mekka. Prüfen Sie bei Problemen bitte die Standortfreigabe in Ihren Browser-Einstellungen.",
      },
      {
        q: "Sind Koran, Hadithe und Grundlagentools kostenlos nutzbar?",
        a: "Ja. Der Zugang zum Heiligen Koran, zu authentischen Hadith-Sammlungen, zu Gebetszeiten, dem Zakat-Rechner und allen Wissenskategorien ist für jeden frei zugänglich.",
      },
      {
        q: "Wie kann ich die Sprache zwischen Deutsch und Englisch wechseln?",
        a: "Oben rechts in der Navigationsleiste finden Sie den Sprachumschalter (DE / EN), mit dem die gesamte Plattform sofort zwischen Deutsch und Englisch wechselt.",
      },
      {
        q: "Wie verwalte oder kündige ich ein Abonnement?",
        a: "Sie können Ihr Abonnement in Ihrem Profil verwalten oder uns direkt an contact@nejatpro.com schreiben – wir helfen innerhalb eines Werktags.",
      },
    ],
    guidesTitle: "Wissensmagazin & Anleitungen",
    guidesText:
      "Vertiefende Artikel zu Gebet, Ramadan, Zakat und Koran-Reflexion finden Sie in unserem redaktionellen Blog.",
    guidesLinkText: "Zum Nejat Blog",
    communityTitle: "Gemeinschaft & Austausch",
    communityText:
      "Entdecken Sie gemeinsame Hatim-Runden, die Khutbah der Woche und tägliche Impulse.",
    communityLinkText: "Zum Community-Bereich",
  },
  en: {
    title: "Help & Support",
    subtitle: "Answers to common questions, platform guides, and direct contact with the Nejat Pro team.",
    back: "Back",
    helpAndSupport: "Direct Contact & Support",
    helpAndSupportText:
      "Have questions about using Nejat Pro, suggestions for new tools, or a technical issue? Our team is happy to assist you:",
    supportEmail: "contact@nejatpro.com",
    contactPageText: "Open Contact Form",
    faqTitle: "Frequently Asked Questions (FAQ)",
    faqItems: [
      {
        q: "How does the Qibla compass calculate the direction to Makkah?",
        a: "Once you grant location permission in your browser, the compass computes the exact great-circle bearing from your coordinates to the Kaaba. If it does not update, please check location permissions in your browser settings.",
      },
      {
        q: "Are the Quran, Hadith collections, and core tools free to use?",
        a: "Yes. Access to the Holy Quran, authentic Hadith collections, prayer times, the Zakat calculator, and all foundational educational sections is completely free.",
      },
      {
        q: "How do I switch between German and English?",
        a: "Use the language toggle (DE / EN) in the top-right header to switch the entire Nejat Pro platform instantly between German and English.",
      },
      {
        q: "How can I manage or cancel a subscription?",
        a: "You can manage active plans from your profile page or email contact@nejatpro.com directly for prompt assistance.",
      },
    ],
    guidesTitle: "Knowledge Journal & Guides",
    guidesText:
      "Explore practical articles on prayer, Ramadan, Zakat, and Quran reflection in our editorial blog.",
    guidesLinkText: "Visit Nejat Blog",
    communityTitle: "Community & Shared Learning",
    communityText:
      "Discover collective Quran Hatim sessions, the Khutbah of the Week, and daily reflections.",
    communityLinkText: "Visit Community Hub",
  },
};

export default function SupportPage() {
  const { language } = useLanguage();
  const router = useRouter();
  const c = content[language] || content.de;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Button onClick={() => router.back()} variant="ghost" className="mb-8">
        <ArrowLeft className="mr-2 h-4 w-4" />
        {c.back}
      </Button>

      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-muted-foreground mt-3 text-lg">{c.subtitle}</p>
      </header>

      <div className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LifeBuoy className="h-5 w-5 text-primary" />
              {c.helpAndSupport}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">{c.helpAndSupportText}</p>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={`mailto:${c.supportEmail}`}
                className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
              >
                <Mail className="h-4 w-4" />
                {c.supportEmail}
              </a>
              <Button asChild variant="outline" size="sm">
                <Link href="/contact">{c.contactPageText}</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-primary" />
              {c.faqTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {c.faqItems.map((item, i) => (
              <div key={i} className="space-y-1 border-b last:border-b-0 pb-4 last:pb-0">
                <h3 className="font-semibold text-foreground">{item.q}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.a}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                {c.guidesTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{c.guidesText}</p>
              <Button asChild variant="link" className="p-0 h-auto">
                <Link href="/blog">{c.guidesLinkText}</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                {c.communityTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{c.communityText}</p>
              <Button asChild variant="link" className="p-0 h-auto">
                <Link href="/community">{c.communityLinkText}</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
