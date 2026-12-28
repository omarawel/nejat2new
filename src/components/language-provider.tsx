"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from "react"
import {
  DEFAULT_FALLBACK_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  detectDeviceLanguage,
  isValidLanguagePreference,
  readStoredLanguagePreference,
  resolveActiveLanguage,
  type DeviceLanguageInfo,
  type Language,
  type LanguagePreference,
} from "@/lib/language-detection"

export type { Language, LanguagePreference }

type LanguageProviderProps = {
  children: React.ReactNode
  defaultLanguage?: Language
  storageKey?: string
}

type LanguageProviderState = {
  /** Active resolved UI language ('de' | 'en') */
  language: Language
  /** User's saved preference ('system' | 'de' | 'en') */
  preference: LanguagePreference
  /** Resolved device language ('de' | 'en') */
  deviceLanguage: Language
  /** Raw primary browser/OS language tag (e.g. 'de-DE', 'am-ET') */
  rawDeviceLanguage: string
  /** True when the device language is supported directly (not using fallback) */
  isDeviceLanguageSupported: boolean
  /** Save 'system', 'de', or 'en' to localStorage and apply immediately */
  setLanguagePreference: (preference: LanguagePreference) => void
  /** Backward-compatible setter (accepts 'de' | 'en' | 'system') */
  setLanguage: (language: LanguagePreference) => void
}

const initialState: LanguageProviderState = {
  language: DEFAULT_FALLBACK_LANGUAGE,
  preference: "system",
  deviceLanguage: DEFAULT_FALLBACK_LANGUAGE,
  rawDeviceLanguage: DEFAULT_FALLBACK_LANGUAGE,
  isDeviceLanguageSupported: true,
  setLanguagePreference: () => null,
  setLanguage: () => null,
}

const LanguageProviderContext = createContext<LanguageProviderState>(initialState)

export function LanguageProvider({
  children,
  defaultLanguage = DEFAULT_FALLBACK_LANGUAGE,
  storageKey = LANGUAGE_STORAGE_KEY,
  ...props
}: LanguageProviderProps) {
  const [preference, setPreferenceState] = useState<LanguagePreference>("system")
  const [deviceInfo, setDeviceInfo] = useState<DeviceLanguageInfo>({
    language: defaultLanguage,
    rawDeviceLanguage: defaultLanguage,
    isSupported: true,
    matchedSecondary: false,
  })
  const [language, setActiveLanguage] = useState<Language>(defaultLanguage)
  const [isMounted, setIsMounted] = useState(false)

  const readCurrentDeviceInfo = useCallback((): DeviceLanguageInfo => {
    if (typeof navigator === "undefined") {
      return {
        language: defaultLanguage,
        rawDeviceLanguage: defaultLanguage,
        isSupported: true,
        matchedSecondary: false,
      }
    }
    return detectDeviceLanguage(navigator.languages, navigator.language, defaultLanguage)
  }, [defaultLanguage])

  // Initial mount: read preference + detect device language + register SW
  useEffect(() => {
    setIsMounted(true)

    const savedPref = readStoredLanguagePreference(storageKey)
    const detected = readCurrentDeviceInfo()
    const resolved = resolveActiveLanguage(savedPref, detected)

    setPreferenceState(savedPref)
    setDeviceInfo(detected)
    setActiveLanguage(resolved)

    try {
      window.document.documentElement.lang = resolved
    } catch {
      // Ignore DOM errors
    }

    // Register Service Worker
    if ("serviceWorker" in navigator) {
      const registerSw = () => {
        navigator.serviceWorker.register("/sw.js").catch(() => {})
      }
      if (document.readyState === "complete") {
        registerSw()
      } else {
        window.addEventListener("load", registerSw, { once: true })
      }
    }
  }, [storageKey, readCurrentDeviceInfo])

  // Keep <html lang="..."> synchronized whenever active language changes
  useEffect(() => {
    if (!isMounted) return
    try {
      window.document.documentElement.lang = language
    } catch {
      // Ignore DOM errors
    }
  }, [language, isMounted])

  // Live updates when the user changes OS/browser language while the PWA is open
  useEffect(() => {
    if (typeof window === "undefined") return

    const handleLanguageChange = () => {
      const detected = readCurrentDeviceInfo()
      setDeviceInfo(detected)

      const currentPref = readStoredLanguagePreference(storageKey)
      setPreferenceState(currentPref)
      if (currentPref === "system") {
        setActiveLanguage(detected.language)
      }
    }

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key !== storageKey) return
      const nextPref: LanguagePreference = isValidLanguagePreference(event.newValue)
        ? event.newValue
        : "system"
      const detected = readCurrentDeviceInfo()
      setPreferenceState(nextPref)
      setDeviceInfo(detected)
      setActiveLanguage(resolveActiveLanguage(nextPref, detected))
    }

    window.addEventListener("languagechange", handleLanguageChange)
    window.addEventListener("storage", handleStorageChange)

    return () => {
      window.removeEventListener("languagechange", handleLanguageChange)
      window.removeEventListener("storage", handleStorageChange)
    }
  }, [storageKey, readCurrentDeviceInfo])

  const setLanguagePreference = useCallback(
    (nextPref: LanguagePreference) => {
      const validPref: LanguagePreference = isValidLanguagePreference(nextPref)
        ? nextPref
        : "system"
      const detected = readCurrentDeviceInfo()
      const resolved = resolveActiveLanguage(validPref, detected)

      setPreferenceState(validPref)
      setDeviceInfo(detected)
      setActiveLanguage(resolved)

      try {
        window.localStorage.setItem(storageKey, validPref)
      } catch {
        // Ignore storage write failures in restricted browser contexts
      }

      try {
        window.document.documentElement.lang = resolved
      } catch {
        // Ignore DOM errors
      }
    },
    [storageKey, readCurrentDeviceInfo]
  )

  const value: LanguageProviderState = {
    language,
    preference,
    deviceLanguage: deviceInfo.language,
    rawDeviceLanguage: deviceInfo.rawDeviceLanguage,
    isDeviceLanguageSupported: deviceInfo.isSupported,
    setLanguagePreference,
    setLanguage: setLanguagePreference,
  }

  return (
    <LanguageProviderContext.Provider {...props} value={value}>
      {children}
    </LanguageProviderContext.Provider>
  )
}

export const useLanguage = (): LanguageProviderState => {
  const context = useContext(LanguageProviderContext)

  if (context === undefined)
    throw new Error("useLanguage must be used within a LanguageProvider")

  return context
}
