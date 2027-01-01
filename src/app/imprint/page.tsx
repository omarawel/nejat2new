"use client";

import { useLanguage } from "@/components/language-provider";
import { useContactSettings } from "@/components/contact-settings-provider";
import { SocialLinksRow } from "@/components/social-icons";
import {
  formatGermanAddressInline,
  getActiveSocialLinks,
} from "@/lib/contact-settings";
import Link from "next/link";

const content = {
  de: {
    title: "Impressum",
    subtitle: "Angaben gemäß § 5 DDG",
    provider: "Anbieter",
    emailPrefix: "E-Mail",
    phonePrefix: "Telefon",
    responsible: "Verantwortlich für den Inhalt",
    addressAsAbove: "Adresse wie oben",
    social: "Offizielle Kanäle",
    disclaimer: "Haftungsausschluss",
    disclaimerText:
      "Die Inhalte dieser Website werden mit größter Sorgfalt recherchiert und erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte können wir jedoch keine Gewähr übernehmen. Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt.",
    privacy: "Datenschutz",
    privacyPrefix:
      "Ausführliche Informationen zur Verarbeitung personenbezogener Daten sowie zu Google AdSense finden Sie in unserer ",
    privacyLinkLabel: "Datenschutzerklärung",
    privacySuffix: ".",
    disputeResolution: "Verbraucherstreitbeilegung",
    disputeResolutionText:
      "Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.",
  },
  en: {
    title: "Legal Imprint",
    subtitle: "Information pursuant to § 5 DDG (German Digital Services Act)",
    provider: "Service Provider",
    emailPrefix: "Email",
    phonePrefix: "Phone",
    responsible: "Responsible for Editorial Content",
    addressAsAbove: "Address as stated above",
    social: "Official Channels",
    disclaimer: "Liability Disclaimer",
    disclaimerText:
      "The contents of this website are researched and compiled with the utmost care. However, we cannot guarantee absolute accuracy, completeness, or timeliness at all times. Obligations to remove or block the use of information under general statutory law remain unaffected.",
    privacy: "Privacy",
    privacyPrefix:
      "Detailed information regarding personal data processing and Google AdSense can be found in our ",
    privacyLinkLabel: "Privacy Policy",
    privacySuffix: ".",
    disputeResolution: "Consumer Dispute Resolution",
    disputeResolutionText:
      "We are neither willing nor obliged to participate in dispute resolution proceedings before a consumer arbitration board.",
  },
};

export default function ImprintPage() {
  const { language } = useLanguage();
  const { settings } = useContactSettings();
  const lang = language === "de" ? "de" : "en";
  const c = content[lang];
  const info = settings.contactInfo;
  const addressInline = formatGermanAddressInline(info, lang);
  const activeSocials = getActiveSocialLinks(settings.socialLinks);

  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 max-w-4xl">
      <header className="text-center mb-4 sm:mb-6">
        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-sm text-muted-foreground mt-2">{c.subtitle}</p>
      </header>

      <div className="max-w-none mx-auto space-y-8 text-foreground/90 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">{c.provider}</h2>
          <div className="text-muted-foreground space-y-1">
            <p className="font-medium text-foreground">{info.companyName}</p>
            <p>{addressInline}</p>
            <p>
              {c.emailPrefix}:{" "}
              <a href={`mailto:${info.email}`} className="text-primary hover:underline">
                {info.email}
              </a>
            </p>
            {info.phone && (
              <p>
                {c.phonePrefix}: {info.phone}
              </p>
            )}
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">{c.responsible}</h2>
          <p className="text-muted-foreground">
            {info.responsiblePerson} ({c.addressAsAbove})
          </p>
        </section>

        {activeSocials.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-foreground">{c.social}</h2>
            <SocialLinksRow socialLinks={settings.socialLinks} variant="pill" showLabels />
          </section>
        )}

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
