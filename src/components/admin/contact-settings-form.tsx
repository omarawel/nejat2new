"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  Share2,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { useContactSettings } from "@/components/contact-settings-provider";
import { SocialBrandIcon, SocialLinksRow } from "@/components/social-icons";
import {
  DEFAULT_CONTACT_INFO,
  SOCIAL_PLATFORMS,
  formatGermanAddressLines,
  getActiveSocialLinks,
  isSafeHttpUrl,
  normalizeContactSettings,
  type ContactAddressInfo,
  type SocialLinksMap,
  type SocialPlatformId,
} from "@/lib/contact-settings";
import { updateSiteSettings } from "@/lib/site-settings";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const copy = {
  de: {
    addressTitle: "Geschäftsadresse (Deutsches Format)",
    addressDesc:
      "Diese Adresse wird automatisch im Footer, Impressum, Datenschutz, Kontakt und Support angezeigt.",
    companyName: "Firmen- / Plattformname",
    street: "Straße & Hausnummer",
    streetPlaceholder: "z. B. Irenenstraße 66",
    postalCode: "Postleitzahl (PLZ)",
    postalCodePlaceholder: "z. B. 40468",
    city: "Stadt",
    cityPlaceholder: "z. B. Düsseldorf",
    countryDe: "Land (Deutsch)",
    countryEn: "Land (Englisch)",
    responsiblePerson: "Verantwortlich für den Inhalt (§ 5 DDG)",
    previewTitle: "Live-Vorschau (Deutsches Adressformat)",
    previewDe: "Deutsch",
    previewEn: "Englisch",
    directTitle: "Direktkontakt",
    directDesc: "Offizielle E-Mail-Adresse, Telefonnummer und Website-URL.",
    email: "Offizielle E-Mail",
    phone: "Telefonnummer",
    website: "Website-URL",
    socialTitle: "Social-Media-Kanäle (10 Plattformen)",
    socialDesc:
      "Gib vollständige https://-Links ein. Nur ausgefüllte Kanäle erscheinen öffentlich mit dem passenden Marken-Icon.",
    activeCount: "aktiv",
    invalidUrl: "Bitte eine gültige URL mit https:// oder http:// eingeben.",
    clear: "Leeren",
    open: "Link öffnen",
    socialPreviewTitle: "Vorschau der aktiven Social-Media-Icons",
    socialPreviewEmpty: "Noch keine Social-Media-Links hinterlegt.",
    save: "Alle Änderungen speichern",
    saving: "Speichert...",
    savedTitle: "Gespeichert!",
    savedDesc: "Kontaktadresse und Social-Media-Kanäle wurden live auf der gesamten Plattform aktualisiert.",
    saveErrorTitle: "Speichern fehlgeschlagen",
    saveErrorDesc: "Bitte prüfe deine Eingaben und Admin-Berechtigung.",
    invalidEmailMsg: "Bitte eine gültige E-Mail-Adresse eingeben.",
  },
  en: {
    addressTitle: "Business Address (German Postal Format)",
    addressDesc:
      "This address automatically updates across Footer, Imprint, Privacy Policy, Contact, and Support pages.",
    companyName: "Company / Platform Name",
    street: "Street & House Number",
    streetPlaceholder: "e.g. Irenenstraße 66",
    postalCode: "Postal Code (PLZ)",
    postalCodePlaceholder: "e.g. 40468",
    city: "City",
    cityPlaceholder: "e.g. Düsseldorf",
    countryDe: "Country (German)",
    countryEn: "Country (English)",
    responsiblePerson: "Responsible for Content (§ 5 DDG)",
    previewTitle: "Live Preview (German Postal Format)",
    previewDe: "German",
    previewEn: "English",
    directTitle: "Direct Contact Details",
    directDesc: "Official email address, phone number, and website URL.",
    email: "Official Email",
    phone: "Phone Number",
    website: "Website URL",
    socialTitle: "Social Media Channels (10 Platforms)",
    socialDesc:
      "Enter full https:// URLs. Only filled channels are shown publicly with their official brand icons.",
    activeCount: "active",
    invalidUrl: "Please enter a valid URL starting with https:// or http://.",
    clear: "Clear",
    open: "Open link",
    socialPreviewTitle: "Live Preview of Active Social Icons",
    socialPreviewEmpty: "No social media links configured yet.",
    save: "Save All Changes",
    saving: "Saving...",
    savedTitle: "Saved!",
    savedDesc: "Contact address and social media channels are now live across the entire platform.",
    saveErrorTitle: "Save Failed",
    saveErrorDesc: "Please check your inputs and admin permissions.",
    invalidEmailMsg: "Please enter a valid email address.",
  },
};

export function ContactSettingsForm() {
  const { language } = useLanguage();
  const c = copy[language === "de" ? "de" : "en"];
  const { settings, loading, applySettings } = useContactSettings();
  const { toast } = useToast();

  const [contactInfo, setContactInfo] = useState<ContactAddressInfo>(DEFAULT_CONTACT_INFO);
  const [socialLinks, setSocialLinks] = useState<SocialLinksMap>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setContactInfo(settings.contactInfo);
    setSocialLinks(settings.socialLinks);
  }, [settings]);

  const updateField = (field: keyof ContactAddressInfo, value: string) => {
    setContactInfo((prev) => ({ ...prev, [field]: value }));
  };

  const updateSocial = (platformId: SocialPlatformId, value: string) => {
    setSocialLinks((prev) => ({ ...prev, [platformId]: value }));
  };

  const activeSocialList = getActiveSocialLinks(socialLinks);

  const invalidSocialIds = SOCIAL_PLATFORMS.filter((p) => {
    const val = (socialLinks[p.id] || "").trim();
    return val.length > 0 && !isSafeHttpUrl(val);
  }).map((p) => p.id);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedEmail = contactInfo.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      toast({
        variant: "destructive",
        title: c.saveErrorTitle,
        description: c.invalidEmailMsg,
      });
      return;
    }

    if (invalidSocialIds.length > 0) {
      toast({
        variant: "destructive",
        title: c.saveErrorTitle,
        description: c.invalidUrl,
      });
      return;
    }

    setIsSaving(true);
    try {
      const cleanedSocial: SocialLinksMap = {};
      for (const platform of SOCIAL_PLATFORMS) {
        const val = (socialLinks[platform.id] || "").trim();
        if (val && isSafeHttpUrl(val)) {
          cleanedSocial[platform.id] = val;
        }
      }

      const normalized = normalizeContactSettings({
        contactInfo: {
          ...contactInfo,
          email: trimmedEmail,
        },
        socialLinks: cleanedSocial,
      });

      await updateSiteSettings({
        contactInfo: normalized.contactInfo,
        socialLinks: normalized.socialLinks,
      });

      applySettings(normalized);

      toast({
        title: c.savedTitle,
        description: c.savedDesc,
      });
    } catch (err) {
      console.error("Failed to save contact settings:", err);
      toast({
        variant: "destructive",
        title: c.saveErrorTitle,
        description: err instanceof Error ? err.message : c.saveErrorDesc,
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const deLines = formatGermanAddressLines(contactInfo, "de");
  const enLines = formatGermanAddressLines(contactInfo, "en");

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* 1. German Street Address */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <MapPin className="h-5 w-5 text-primary" />
            {c.addressTitle}
          </CardTitle>
          <CardDescription>{c.addressDesc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cs-company">{c.companyName}</Label>
              <Input
                id="cs-company"
                value={contactInfo.companyName}
                onChange={(e) => updateField("companyName", e.target.value)}
                maxLength={160}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cs-responsible">{c.responsiblePerson}</Label>
              <Input
                id="cs-responsible"
                value={contactInfo.responsiblePerson}
                onChange={(e) => updateField("responsiblePerson", e.target.value)}
                maxLength={160}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cs-street">{c.street}</Label>
            <Input
              id="cs-street"
              value={contactInfo.street}
              onChange={(e) => updateField("street", e.target.value)}
              placeholder={c.streetPlaceholder}
              maxLength={200}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cs-plz">{c.postalCode}</Label>
              <Input
                id="cs-plz"
                value={contactInfo.postalCode}
                onChange={(e) => updateField("postalCode", e.target.value)}
                placeholder={c.postalCodePlaceholder}
                maxLength={20}
                required
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="cs-city">{c.city}</Label>
              <Input
                id="cs-city"
                value={contactInfo.city}
                onChange={(e) => updateField("city", e.target.value)}
                placeholder={c.cityPlaceholder}
                maxLength={120}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cs-country-de">{c.countryDe}</Label>
              <Input
                id="cs-country-de"
                value={contactInfo.countryDe}
                onChange={(e) => updateField("countryDe", e.target.value)}
                placeholder="Deutschland"
                maxLength={100}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cs-country-en">{c.countryEn}</Label>
              <Input
                id="cs-country-en"
                value={contactInfo.countryEn}
                onChange={(e) => updateField("countryEn", e.target.value)}
                placeholder="Germany"
                maxLength={100}
                required
              />
            </div>
          </div>

          <div className="rounded-lg border bg-muted/40 p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {c.previewTitle}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-[11px] font-medium text-primary mb-1">{c.previewDe}</p>
                <p className="font-medium">{contactInfo.companyName}</p>
                {deLines.map((line, i) => (
                  <p key={i} className="text-muted-foreground">
                    {line}
                  </p>
                ))}
              </div>
              <div>
                <p className="text-[11px] font-medium text-primary mb-1">{c.previewEn}</p>
                <p className="font-medium">{contactInfo.companyName}</p>
                {enLines.map((line, i) => (
                  <p key={i} className="text-muted-foreground">
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Direct Contact */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Mail className="h-5 w-5 text-primary" />
            {c.directTitle}
          </CardTitle>
          <CardDescription>{c.directDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cs-email" className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" /> {c.email}
              </Label>
              <Input
                id="cs-email"
                type="email"
                value={contactInfo.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="contact@nejatpro.com"
                maxLength={254}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cs-phone" className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" /> {c.phone}
              </Label>
              <Input
                id="cs-phone"
                type="tel"
                value={contactInfo.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="+49 1590 6467215"
                maxLength={50}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cs-website" className="flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5" /> {c.website}
              </Label>
              <Input
                id="cs-website"
                type="url"
                value={contactInfo.website}
                onChange={(e) => updateField("website", e.target.value)}
                placeholder="https://www.nejatpro.com"
                maxLength={500}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. All 10 Social Media Channels */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Share2 className="h-5 w-5 text-primary" />
                {c.socialTitle}
              </CardTitle>
              <CardDescription className="mt-1">{c.socialDesc}</CardDescription>
            </div>
            <Badge variant="outline" className="text-xs font-medium">
              <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-emerald-600" />
              {activeSocialList.length} / {SOCIAL_PLATFORMS.length} {c.activeCount}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SOCIAL_PLATFORMS.map((platform) => {
              const rawVal = socialLinks[platform.id] || "";
              const trimmed = rawVal.trim();
              const isValid = trimmed.length > 0 && isSafeHttpUrl(trimmed);
              const isInvalid = trimmed.length > 0 && !isValid;

              return (
                <div
                  key={platform.id}
                  className="rounded-lg border p-3.5 space-y-2 bg-card hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Label
                      htmlFor={`social-${platform.id}`}
                      className="flex items-center gap-2.5 font-semibold text-sm cursor-pointer"
                    >
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-md bg-muted text-foreground ${platform.hoverClass}`}
                      >
                        <SocialBrandIcon platform={platform.id} className="h-4 w-4" />
                      </span>
                      {platform.label}
                    </Label>
                    <div className="flex items-center gap-1">
                      {isValid && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          title={c.open}
                          asChild
                        >
                          <a href={trimmed} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </Button>
                      )}
                      {rawVal && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          title={c.clear}
                          onClick={() => updateSocial(platform.id, "")}
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                  <Input
                    id={`social-${platform.id}`}
                    type="url"
                    value={rawVal}
                    onChange={(e) => updateSocial(platform.id, e.target.value)}
                    placeholder={platform.placeholder}
                    maxLength={500}
                    className={isInvalid ? "border-destructive focus-visible:ring-destructive" : ""}
                  />
                  {isInvalid && <p className="text-[11px] text-destructive">{c.invalidUrl}</p>}
                </div>
              );
            })}
          </div>

          <div className="rounded-lg border bg-muted/40 p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {c.socialPreviewTitle}
            </p>
            {activeSocialList.length === 0 ? (
              <p className="text-xs text-muted-foreground">{c.socialPreviewEmpty}</p>
            ) : (
              <SocialLinksRow socialLinks={socialLinks} variant="pill" showLabels />
            )}
          </div>
        </CardContent>
        <CardFooter className="border-t bg-muted/20 pt-5">
          <Button type="submit" disabled={isSaving} size="lg">
            {isSaving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {isSaving ? c.saving : c.save}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
