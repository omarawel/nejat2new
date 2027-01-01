"use client"

import { useLanguage } from "@/components/language-provider";
import { useContactSettings } from "@/components/contact-settings-provider";
import { formatGermanAddressInline } from "@/lib/contact-settings";
import Link from "next/link";

interface PrivacyPoint {
  label: string;
  text: string;
}

interface PrivacySection {
  title: string;
  content?: string;
  points?: PrivacyPoint[];
  link?: {
    href: string;
    label: string;
  };
}

const content: Record<"de" | "en", { title: string; back: string; lastUpdated: string; sections: PrivacySection[] }> = {
  de: {
    title: "Datenschutzerklärung",
    back: "Zurück",
    lastUpdated: "Stand: November 2026",
    sections: [
      {
        title: "1. Datenschutz auf einen Blick",
        content:
          "Wir legen großen Wert auf den Schutz Ihrer persönlichen Daten. Die Verarbeitung erfolgt ausschließlich auf Grundlage der gesetzlichen Vorschriften (DSGVO, BDSG). In dieser Datenschutzerklärung informieren wir Sie transparent über Art, Umfang und Zweck der Datenverarbeitung auf Nejat Pro (nejatpro.com).",
      },
      {
        title: "2. Verantwortlicher",
        content:
          "Nejat FinTech (Nejat Pro)\nIrenenstraße 66, 40468 Düsseldorf, Deutschland\nE-Mail: contact@nejatpro.com\nTelefon: +49 1590 6467215",
      },
      {
        title: "3. Erfassung und Verarbeitung personenbezogener Daten",
        points: [
          {
            label: "Konto- und Profildaten",
            text: "Bei der Registrierung oder Anmeldung über Firebase Authentication verarbeiten wir Ihren Namen, Ihre E-Mail-Adresse sowie gespeicherte Lernfortschritte (z. B. Favoriten, Gebets- und Leseziele) zur Bereitstellung Ihres Kontos.",
          },
          {
            label: "Standortdaten",
            text: "Beim Nutzen des Qibla-Kompasses oder lokaler Gebetszeiten wird Ihre Position nur nach ausdrücklicher Freigabe durch Ihren Browser abgefragt, um Richtung und Zeiten lokal zu berechnen.",
          },
          {
            label: "KI- und Audiofunktionen",
            text: "Eingaben in interaktiven Lern- und KI-Werkzeugen werden verschlüsselt zur Verarbeitung der jeweiligen Anfrage übermittelt und nicht für unbefugte Zwecke verkauft.",
          },
          {
            label: "Cookies & lokale Speicherung",
            text: "Unsere Website verwendet technisch notwendige Speicherungen (z. B. Sprach- und Theme-Einstellung) sowie – nach Ihrer Einwilligung – Cookies für Analyse- und Werbezwecke.",
          },
          {
            label: "Abonnement- und Zahlungsdaten",
            text: "Bei kostenpflichtigen Pro-Mitgliedschaften werden Zahlungsvorgänge sicher über unseren Zahlungsdienstleister Stripe abgewickelt. Wir speichern keine vollständigen Kreditkartendaten.",
          },
        ],
      },
      {
        title: "4. Google AdSense und Werbung",
        content:
          "Auf Nejat Pro nutzen wir Google AdSense, einen Dienst zum Einbinden von Werbeanzeigen der Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Irland). Google AdSense verwendet Cookies und Web Beacons, um Anzeigen bereitzustellen, die für Nutzer relevant sind, Berichte zur Kampagnenleistung zu erstellen und Betrug zu verhindern. Sofern Sie der Verwendung von Cookies zustimmen, kann Google mithilfe von Cookies Informationen über Ihren Besuch auf dieser und anderen Websites nutzen, um personalisierte Werbung anzuzeigen. Sie können personalisierte Werbung jederzeit in den Google-Anzeigeneinstellungen deaktivieren.",
        link: {
          href: "https://adssettings.google.com",
          label: "Google-Anzeigeneinstellungen verwalten",
        },
      },
      {
        title: "5. Weitergabe von Daten",
        content:
          "Eine Weitergabe Ihrer personenbezogenen Daten an Dritte erfolgt ausschließlich im Rahmen der Vertragserfüllung (z. B. Hosting/Authentifizierung über Google Firebase, Zahlungsabwicklung über Stripe), aufgrund gesetzlicher Verpflichtungen oder nach Ihrer ausdrücklichen Einwilligung.",
      },
      {
        title: "6. Ihre Rechte nach der DSGVO",
        content:
          "Sie haben jederzeit das Recht auf Auskunft über Ihre gespeicherten Daten, Berichtigung unrichtiger Daten, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit sowie Widerspruch gegen die Verarbeitung. Zudem steht Ihnen ein Beschwerderecht bei der zuständigen Datenschutz-Aufsichtsbehörde zu.",
      },
      {
        title: "7. Kontakt zum Datenschutz",
        content:
          "Bei Fragen zum Datenschutz oder zur Ausübung Ihrer Rechte wenden Sie sich bitte jederzeit per E-Mail an contact@nejatpro.com.",
      },
    ],
  },
  en: {
    title: "Privacy Policy",
    back: "Back",
    lastUpdated: "Last updated: November 2026",
    sections: [
      {
        title: "1. Privacy at a Glance",
        content:
          "We take the protection of your personal data very seriously. All data processing complies strictly with applicable data protection laws, including the EU General Data Protection Regulation (GDPR). This Privacy Policy explains what data we process on Nejat Pro (nejatpro.com) and why.",
      },
      {
        title: "2. Data Controller",
        content:
          "Nejat FinTech (Nejat Pro)\nIrenenstr. 66, 40468 Düsseldorf, Germany\nEmail: contact@nejatpro.com\nPhone: +49 1590 6467215",
      },
      {
        title: "3. Collection and Processing of Personal Data",
        points: [
          {
            label: "Account & Profile Data",
            text: "When you register or sign in via Firebase Authentication, we process your name, email address, and saved study progress (such as favorites and reading goals) to operate your account.",
          },
          {
            label: "Location Data",
            text: "When using the Qibla compass or local prayer times, your device location is requested only with your explicit browser permission in order to calculate directions and timings.",
          },
          {
            label: "AI & Interactive Tools",
            text: "Prompts submitted to educational or AI-assisted tools are transmitted securely to fulfill your request and are never sold to third-party data brokers.",
          },
          {
            label: "Cookies & Local Storage",
            text: "We use essential browser storage (such as language and theme preferences) as well as cookies for analytics and advertising subject to your consent.",
          },
          {
            label: "Subscription & Payment Data",
            text: "Paid memberships are processed securely via Stripe. Nejat Pro never stores your full payment card details on its own servers.",
          },
        ],
      },
      {
        title: "4. Google AdSense & Advertising",
        content:
          "Nejat Pro uses Google AdSense, an advertising service provided by Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Ireland). Google AdSense uses cookies and similar technologies to display relevant advertisements, measure performance, and prevent invalid traffic. Subject to your consent, Google may use cookies to serve ads based on your prior visits to this website or other websites. You can opt out of personalized advertising at any time through Google Ad Settings.",
        link: {
          href: "https://adssettings.google.com",
          label: "Manage Google Ad Settings",
        },
      },
      {
        title: "5. Sharing of Data",
        content:
          "Personal data is shared only where necessary to deliver our services (such as cloud infrastructure via Google Firebase or payment processing via Stripe), to comply with legal obligations, or with your explicit consent.",
      },
      {
        title: "6. Your Rights Under GDPR",
        content:
          "You have the right to request access to your stored personal data, rectification of inaccurate data, erasure, restriction of processing, data portability, and objection to processing. You also have the right to lodge a complaint with a competent supervisory authority.",
      },
      {
        title: "7. Privacy Contact",
        content:
          "If you have any questions about privacy or wish to exercise your rights, please contact us at contact@nejatpro.com.",
      },
    ],
  },
};

export default function PrivacyPage() {
  const { language } = useLanguage();
  const { settings } = useContactSettings();
  const lang = language === "de" ? "de" : "en";
  const c = content[lang];
  const info = settings.contactInfo;
  const addressInline = formatGermanAddressInline(info, lang);
  const liveControllerBlock =
    lang === "de"
      ? `${info.companyName}\n${addressInline}\nE-Mail: ${info.email}${info.phone ? `\nTelefon: ${info.phone}` : ""}`
      : `${info.companyName}\n${addressInline}\nEmail: ${info.email}${info.phone ? `\nPhone: ${info.phone}` : ""}`;
  const liveContactBlock =
    lang === "de"
      ? `Bei Fragen zum Datenschutz oder zur Ausübung Ihrer Rechte wenden Sie sich bitte jederzeit per E-Mail an ${info.email}.`
      : `If you have any questions about privacy or wish to exercise your rights, please contact us at ${info.email}.`;

  const resolvedSections = c.sections.map((section, idx) => {
    if (idx === 1) return { ...section, content: liveControllerBlock };
    if (idx === c.sections.length - 1) return { ...section, content: liveContactBlock };
    return section;
  });

  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 max-w-4xl">

      <header className="text-center mb-4 sm:mb-6">
        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-sm text-muted-foreground mt-2">{c.lastUpdated}</p>
      </header>

      <div className="max-w-none mx-auto space-y-8 text-foreground/90 leading-relaxed">
        {resolvedSections.map((section, index) => (
          <section key={index} className="space-y-3">
            <h2 className="text-2xl font-semibold text-foreground">{section.title}</h2>
            {section.content && (
              <p className="whitespace-pre-wrap text-muted-foreground">{section.content}</p>
            )}
            {section.points && (
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                {section.points.map((point, pIndex) => (
                  <li key={pIndex}>
                    <strong className="text-foreground">{point.label}:</strong> {point.text}
                  </li>
                ))}
              </ul>
            )}
            {section.link && (
              <p>
                <Link
                  href={section.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline font-medium"
                >
                  {section.link.label}
                </Link>
              </p>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
