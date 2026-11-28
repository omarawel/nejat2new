"use client"

import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const content = {
  de: {
    title: "Impressum",
    back: "Zurück",
    subtitle: "Angaben gemäß § 5 DDG",
    provider: "Anbieter",
    providerDetails: [
      "Nejat FinTech (Nejat Pro)",
      "Irenenstraße 66, 40468 Düsseldorf, Deutschland",
      "E-Mail: info@nejatpro.com / contact@nejatpro.com",
      "Telefon: +49 1590 6467215",
    ],
    responsible: "Verantwortlich für den Inhalt",
    responsiblePerson: "Omar Awel (Adresse wie oben)",
    disclaimer: "Haftungsausschluss",
    disclaimerText:
      "Die Inhalte dieser Website werden mit größter Sorgfalt recherchiert und erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte können wir jedoch keine Gewähr übernehmen. Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt.",
    privacy: "Datenschutz",
    privacyPrefix: "Ausführliche Informationen zur Verarbeitung personenbezogener Daten sowie zu Google AdSense finden Sie in unserer ",
    privacyLinkLabel: "Datenschutzerklärung",
    privacySuffix: ".",
    disputeResolution: "Verbraucherstreitbeilegung",
    disputeResolutionText:
      "Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.",
  },
  en: {
    title: "Legal Imprint",
    back: "Back",
    subtitle: "Information pursuant to § 5 DDG (German Digital Services Act)",
    provider: "Service Provider",
    providerDetails: [
      "Nejat FinTech (Nejat Pro)",
      "Irenenstr. 66, 40468 Düsseldorf, Germany",
      "Email: info@nejatpro.com / contact@nejatpro.com",
      "Phone: +49 1590 6467215",
    ],
    responsible: "Responsible for Editorial Content",
    responsiblePerson: "Omar Awel (Address as stated above)",
    disclaimer: "Liability Disclaimer",
    disclaimerText:
      "The contents of this website are researched and compiled with the utmost care. However, we cannot guarantee absolute accuracy, completeness, or timeliness at all times. Obligations to remove or block the use of information under general statutory law remain unaffected.",
    privacy: "Privacy",
    privacyPrefix: "Detailed information regarding personal data processing and Google AdSense can be found in our ",
    privacyLinkLabel: "Privacy Policy",
    privacySuffix: ".",
    disputeResolution: "Consumer Dispute Resolution",
    disputeResolutionText:
      "We are neither willing nor obliged to participate in dispute resolution proceedings before a consumer arbitration board.",
  },
};

export default function ImprintPage() {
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
        <p className="text-sm text-muted-foreground mt-2">{c.subtitle}</p>
      </header>

      <div className="max-w-none mx-auto space-y-8 text-foreground/90 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">{c.provider}</h2>
          <div className="text-muted-foreground space-y-1">
            {c.providerDetails.map((detail, i) => (
              <p key={i}>{detail}</p>
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">{c.responsible}</h2>
          <p className="text-muted-foreground">{c.responsiblePerson}</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">{c.disclaimer}</h2>
          <p className="text-muted-foreground">{c.disclaimerText}</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">{c.privacy}</h2>
          <p className="text-muted-foreground">
            {c.privacyPrefix}
            <Link href="/privacy" className="text-primary hover:underline font-medium">
              {c.privacyLinkLabel}
            </Link>
            {c.privacySuffix}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">{c.disputeResolution}</h2>
          <p className="text-muted-foreground">{c.disputeResolutionText}</p>
        </section>
      </div>
    </div>
  );
}
