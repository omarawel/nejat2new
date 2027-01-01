"use client";

import { Mail, MapPin, Phone, Globe } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { useContactSettings } from "@/components/contact-settings-provider";
import { SocialLinksRow } from "@/components/social-icons";
import {
  formatGermanAddressLines,
  getActiveSocialLinks,
  normalizePhoneHref,
} from "@/lib/contact-settings";
import { ContactForm } from "@/components/contact/ContactForm";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const content = {
  de: {
    title: "Kontaktieren Sie uns",
    back: "Zurück zu den Funktionen",
    description:
      "Haben Sie eine Frage, einen Vorschlag oder benötigen Sie Unterstützung? Füllen Sie das Formular aus oder erreichen Sie uns direkt über unsere Kontaktadresse.",
    formTitle: "Kontaktformular",
    formDescription: "Wir freuen uns auf Ihre Nachricht.",
    nameLabel: "Ihr Name",
    namePlaceholder: "Max Mustermann",
    emailLabel: "Ihre E-Mail",
    emailPlaceholder: "max@example.com",
    messageLabel: "Ihre Nachricht",
    messagePlaceholder: "Schreiben Sie Ihre Nachricht hier...",
    submitButton: "Nachricht senden",
    toastSuccessTitle: "Nachricht gesendet!",
    toastSuccessDesc: "Vielen Dank für Ihre Kontaktaufnahme. Wir werden uns bald bei Ihnen melden.",
    toastErrorTitle: "Fehler",
    toastErrorDesc:
      "Beim Senden Ihrer Nachricht ist ein Fehler aufgetreten. Bitte versuchen Sie es später erneut.",
    infoTitle: "Kontaktdaten & Adresse",
    infoDesc: "So erreichen Sie das Nejat Pro Team direkt.",
    addressLabel: "Adresse",
    emailInfoLabel: "E-Mail",
    phoneInfoLabel: "Telefon",
    websiteInfoLabel: "Website",
    socialLabel: "Folge uns",
  },
  en: {
    title: "Contact Us",
    back: "Back to Features",
    description:
      "Have a question, a suggestion, or need support? Fill out the form or reach us directly via the contact details below.",
    formTitle: "Contact Form",
    formDescription: "We look forward to hearing from you.",
    nameLabel: "Your Name",
    namePlaceholder: "John Doe",
    emailLabel: "Your Email",
    emailPlaceholder: "john@example.com",
    messageLabel: "Your Message",
    messagePlaceholder: "Write your message here...",
    submitButton: "Send Message",
    toastSuccessTitle: "Message Sent!",
    toastSuccessDesc: "Thank you for contacting us. We will get back to you shortly.",
    toastErrorTitle: "Error",
    toastErrorDesc: "There was an error sending your message. Please try again later.",
    infoTitle: "Contact Details & Address",
    infoDesc: "Reach the Nejat Pro team directly.",
    addressLabel: "Address",
    emailInfoLabel: "Email",
    phoneInfoLabel: "Phone",
    websiteInfoLabel: "Website",
    socialLabel: "Follow Us",
  },
};

export default function ContactPageClient() {
  const { language } = useLanguage();
  const { settings } = useContactSettings();
  const c = content[language === "de" ? "de" : "en"];
  const info = settings.contactInfo;
  const addressLines = formatGermanAddressLines(info, language === "de" ? "de" : "en");
  const phoneHref = normalizePhoneHref(info.phone);
  const activeSocials = getActiveSocialLinks(settings.socialLinks);

  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 max-w-5xl">
      <header className="text-center mb-4 sm:mb-6">
        <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
        <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">{c.description}</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-2xl">{c.infoTitle}</CardTitle>
            <CardDescription>{c.infoDesc}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/10 p-2.5 text-primary shrink-0">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="text-sm leading-relaxed">
                <p className="font-semibold text-foreground">{c.addressLabel}</p>
                <p className="font-medium text-foreground mt-0.5">{info.companyName}</p>
                {addressLines.map((line, i) => (
                  <p key={i} className="text-muted-foreground">
                    {line}
                  </p>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/10 p-2.5 text-primary shrink-0">
                <Mail className="h-5 w-5" />
              </div>
              <div className="text-sm">
                <p className="font-semibold text-foreground">{c.emailInfoLabel}</p>
                <a
                  href={`mailto:${info.email}`}
                  className="text-primary hover:underline font-medium"
                >
                  {info.email}
                </a>
              </div>
            </div>

            {info.phone && (
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-primary/10 p-2.5 text-primary shrink-0">
                  <Phone className="h-5 w-5" />
                </div>
                <div className="text-sm">
                  <p className="font-semibold text-foreground">{c.phoneInfoLabel}</p>
                  {phoneHref ? (
                    <a
                      href={phoneHref}
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      {info.phone}
                    </a>
                  ) : (
                    <p className="text-muted-foreground">{info.phone}</p>
                  )}
                </div>
              </div>
            )}

            {info.website && (
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-primary/10 p-2.5 text-primary shrink-0">
                  <Globe className="h-5 w-5" />
                </div>
                <div className="text-sm">
                  <p className="font-semibold text-foreground">{c.websiteInfoLabel}</p>
                  <a
                    href={info.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary transition-colors break-all"
                  >
                    {info.website}
                  </a>
                </div>
              </div>
            )}

            {activeSocials.length > 0 && (
              <div className="pt-4 border-t space-y-3">
                <p className="text-sm font-semibold text-foreground">{c.socialLabel}</p>
                <SocialLinksRow socialLinks={settings.socialLinks} variant="pill" showLabels />
              </div>
            )}
          </CardContent>
        </Card>

        <ContactForm c={c} />
      </div>
    </div>
  );
}
