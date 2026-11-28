"use client"

import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

const content = {
  de: {
    title: "Allgemeine Geschäftsbedingungen (AGB)",
    back: "Zurück",
    lastUpdated: "Stand: November 2026",
    sections: [
      {
        title: "1. Geltungsbereich",
        content:
          "Diese Allgemeinen Geschäftsbedingungen (AGB) gelten für die Nutzung der Plattform Nejat Pro (nejatpro.com), betrieben von Nejat FinTech, im Folgenden „Anbieter“ genannt. Sie regeln die Rechte und Pflichten zwischen Anbieter und Nutzern.",
      },
      {
        title: "2. Leistungsbeschreibung & Nutzungsrechte",
        content:
          "Nejat Pro bietet digitale islamische Bildungs-, Informations- und Alltagswerkzeuge (u. a. Koran-Zugang, Hadith-Sammlungen, Gebetszeiten, Qibla-Kompass, Zakat-Rechner sowie redaktionelle Beiträge). Die Basisnutzung ist kostenlos und kann durch Werbung (z. B. Google AdSense) mitfinanziert werden. Alle Inhalte sind für die persönliche, nicht-kommerzielle Nutzung bestimmt.",
      },
      {
        title: "3. Premium-Abonnement",
        content:
          "Ein optionales Premium-Abonnement entfernt Werbeanzeigen und schaltet erweiterte Funktionen frei. Die Zahlungsabwicklung erfolgt über unseren externen Zahlungsdienstleister Stripe. Bestehende Abonnements können jederzeit zum Ende des jeweiligen Abrechnungszeitraums über die Kontoeinstellungen oder per E-Mail an contact@nejatpro.com gekündigt werden.",
      },
      {
        title: "4. Nutzerpflichten",
        content:
          "Nutzer verpflichten sich, die Plattform nicht missbräuchlich zu verwenden, keine rechtswidrigen Inhalte hochzuladen und automatisierte Abrufe zu unterlassen, die den stabilen Betrieb beeinträchtigen. Die Nutzung optionaler Standort- oder Benachrichtigungsfunktionen erfolgt freiwillig.",
      },
      {
        title: "5. Haftungsausschluss & Hinweis zu Inhalten",
        content:
          "Wir erstellen alle religiösen und informativen Inhalte mit größter Sorgfalt auf Basis anerkannter Quellen. Dennoch ersetzen digitale Tools und KI-gestützte Hinweise keine individuelle Beratung durch qualifizierte Gelehrte. Für die Exaktheit lokaler Gebetszeiten oder Kompassmessungen auf Basis von Gerätesensoren übernehmen wir keine Gewähr.",
      },
      {
        title: "6. Änderungen der AGB",
        content:
          "Der Anbieter behält sich vor, diese AGB bei Bedarf anzupassen, sofern dies aufgrund geänderter rechtlicher Rahmenbedingungen oder neuer Funktionen erforderlich ist. Über wesentliche Änderungen wird rechtzeitig informiert.",
      },
      {
        title: "7. Schlussbestimmungen",
        content:
          "Sollten einzelne Bestimmungen dieser AGB unwirksam sein, bleibt die Wirksamkeit der übrigen Bestimmungen unberührt. Es gilt deutsches Recht; Gerichtsstand ist – soweit gesetzlich zulässig – Düsseldorf.",
      },
    ],
  },
  en: {
    title: "Terms of Service",
    back: "Back",
    lastUpdated: "Last updated: November 2026",
    sections: [
      {
        title: "1. Scope of Application",
        content:
          "These Terms of Service govern the use of the Nejat Pro platform (nejatpro.com), operated by Nejat FinTech ('Provider'). They define the rights and responsibilities of users accessing our website and tools.",
      },
      {
        title: "2. Services & Usage Rights",
        content:
          "Nejat Pro provides digital Islamic educational resources and everyday utilities (including Quran study tools, Hadith collections, prayer times, Qibla compass, Zakat calculator, and editorial articles). Basic access is free of charge and supported in part by advertising such as Google AdSense. All content is intended for personal, non-commercial use.",
      },
      {
        title: "3. Premium Subscriptions",
        content:
          "An optional Premium membership removes advertisements and unlocks expanded tools. Payments are securely processed via Stripe. Active subscriptions can be canceled at any time before the next billing cycle through account settings or by contacting contact@nejatpro.com.",
      },
      {
        title: "4. User Responsibilities",
        content:
          "Users agree not to misuse the platform, upload unlawful material, or interfere with technical availability through abusive automated requests. Optional features such as browser geolocation or push notifications are strictly opt-in.",
      },
      {
        title: "5. Disclaimer & Content Notice",
        content:
          "While we curate religious and educational material carefully from authentic sources, digital utilities and AI-assisted summaries do not replace personal guidance from qualified scholars. We cannot guarantee uninterrupted accuracy of device-sensor compass readings or third-party prayer calculation feeds.",
      },
      {
        title: "6. Amendments",
        content:
          "We may update these Terms of Service to reflect new platform features or legal requirements. Material updates will be communicated clearly on the platform.",
      },
      {
        title: "7. Final Provisions",
        content:
          "If any provision of these terms is found invalid, the remaining provisions remain in full effect. German law applies, with Düsseldorf as the place of jurisdiction where permitted by law.",
      },
    ],
  },
};

export default function TermsPage() {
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
        <p className="text-sm text-muted-foreground mt-2">{c.lastUpdated}</p>
      </header>

      <div className="max-w-none mx-auto space-y-8 text-foreground/90 leading-relaxed">
        {c.sections.map((section, index) => (
          <section key={index} className="space-y-3">
            <h2 className="text-2xl font-semibold text-foreground">{section.title}</h2>
            <p className="text-muted-foreground">{section.content}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
