"use client"

import * as React from "react"
import { Check, Languages, Smartphone } from "lucide-react"

import { useLanguage, type Language } from "@/components/language-provider"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const labels = {
  de: {
    ariaLabel: "Sprache auswählen",
    menuTitle: "App-Sprache",
    useDeviceLanguage: "Gerätesprache verwenden",
    detected: "Erkannt",
    fallback: "Standard",
    langNames: {
      de: "Deutsch",
      en: "Englisch",
    } as Record<Language, string>,
  },
  en: {
    ariaLabel: "Select language",
    menuTitle: "App Language",
    useDeviceLanguage: "Use device language",
    detected: "Detected",
    fallback: "Fallback",
    langNames: {
      de: "German",
      en: "English",
    } as Record<Language, string>,
  },
}

export function LanguageToggle() {
  const {
    language,
    preference,
    deviceLanguage,
    isDeviceLanguageSupported,
    setLanguagePreference,
  } = useLanguage()

  const t = labels[language] || labels.en
  const detectedName = t.langNames[deviceLanguage] || deviceLanguage.toUpperCase()
  const systemSubtitle = isDeviceLanguageSupported
    ? `${t.detected}: ${detectedName}`
    : `${t.fallback}: ${detectedName}`

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 px-2.5"
          aria-label={t.ariaLabel}
        >
          <Languages className="h-[1.15rem] w-[1.15rem]" />
          <span className="text-xs font-semibold uppercase tracking-wide">
            {language}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel>{t.menuTitle}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => setLanguagePreference("system")}
          className="flex items-center justify-between gap-2 py-2 cursor-pointer"
        >
          <div className="flex items-start gap-2">
            <Smartphone className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
            <div className="flex flex-col">
              <span className="font-medium leading-tight">{t.useDeviceLanguage}</span>
              <span className="text-xs text-muted-foreground">{systemSubtitle}</span>
            </div>
          </div>
          {preference === "system" && <Check className="h-4 w-4 text-primary shrink-0" />}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => setLanguagePreference("de")}
          className="flex items-center justify-between cursor-pointer"
        >
          <span>Deutsch</span>
          {preference === "de" && <Check className="h-4 w-4 text-primary" />}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setLanguagePreference("en")}
          className="flex items-center justify-between cursor-pointer"
        >
          <span>English</span>
          {preference === "en" && <Check className="h-4 w-4 text-primary" />}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
