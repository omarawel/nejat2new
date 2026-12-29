"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { getSiteSettings } from "@/lib/site-settings";
import {
  DEFAULT_CONTACT_SETTINGS,
  normalizeContactSettings,
  type SiteContactSettings,
} from "@/lib/contact-settings";

interface ContactSettingsContextValue {
  settings: SiteContactSettings;
  loading: boolean;
  refresh: () => Promise<void>;
  applySettings: (next: SiteContactSettings) => void;
}

const ContactSettingsContext = createContext<ContactSettingsContextValue>({
  settings: DEFAULT_CONTACT_SETTINGS,
  loading: false,
  refresh: async () => {},
  applySettings: () => {},
});

export function ContactSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteContactSettings>(DEFAULT_CONTACT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await getSiteSettings();
      if (data) {
        setSettings(normalizeContactSettings(data));
      }
    } catch {
      // Keep defaults safely if offline or unavailable
    } finally {
      setLoading(false);
    }
  }, []);

  const applySettings = useCallback((next: SiteContactSettings) => {
    setSettings(normalizeContactSettings(next));
  }, []);

  useEffect(() => {
    let active = true;
    getSiteSettings()
      .then((data) => {
        if (active && data) {
          setSettings(normalizeContactSettings(data));
        }
      })
      .catch(() => {
        // Fallback to built-in defaults
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <ContactSettingsContext.Provider value={{ settings, loading, refresh, applySettings }}>
      {children}
    </ContactSettingsContext.Provider>
  );
}

export function useContactSettings() {
  return useContext(ContactSettingsContext);
}
