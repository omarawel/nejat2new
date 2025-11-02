
"use client"

import React, { createContext, useContext, useState, useEffect } from "react"

export type Language = "de" | "en"

type LanguageProviderProps = {
  children: React.ReactNode
  defaultLanguage?: Language
  storageKey?: string
}

type LanguageProviderState = {
  language: Language
  setLanguage: (language: Language) => void
}

const initialState: LanguageProviderState = {
  language: "de",
  setLanguage: () => null,
}

const LanguageProviderContext = createContext<LanguageProviderState>(initialState)

export function LanguageProvider({
  children,
  defaultLanguage = "de",
  storageKey = "nejat-digital-language",
  ...props
}: LanguageProviderProps) {
  const [language, setLanguage] = useState<Language>(defaultLanguage);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    try {
      const storedLanguage = localStorage.getItem(storageKey) as Language | null;
      const sessionCountryChecked = sessionStorage.getItem("country_checked");

      if (storedLanguage) {
        setLanguage(storedLanguage);
      }
      
      // Fetch country and set language only if not already checked in this session
      if (!sessionCountryChecked) {
        fetch('https://ipapi.co/country_code/')
          .then(res => res.text())
          .then(countryCode => {
            if (countryCode === 'ET') {
              setLanguage('en');
            }
            sessionStorage.setItem("country_checked", "true");
          }).catch(err => {
            console.error("Could not fetch country code:", err);
          });
      }
      
      // Register Service Worker
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', function() {
          navigator.serviceWorker.register('/sw.js').then(function(registration) {
            console.log('Service Worker registration successful with scope: ', registration.scope);
          }, function(err) {
            console.log('Service Worker registration failed: ', err);
          });
        });
      }

    } catch (e) {
      console.error("Error in language provider setup:", e);
    }
  }, [storageKey]);

  useEffect(() => {
    if (isMounted) {
        try {
            const root = window.document.documentElement
            root.lang = language
            localStorage.setItem(storageKey, language)
        } catch (e) {
            console.error("Could not set language preference in local storage:", e);
        }
    }
  }, [language, storageKey, isMounted])

  const value = {
    language,
    setLanguage: (language: Language) => {
      setLanguage(language)
    },
  }
  
  if (!isMounted) {
      return null;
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
