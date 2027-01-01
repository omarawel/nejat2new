
"use client"

import React, { createContext, useContext, useEffect, useState } from "react"

export type Theme = "dark" | "light";

const VALID_THEMES: readonly Theme[] = ["dark", "light"];

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const initialState: ThemeProviderState = {
  theme: "dark",
  setTheme: () => null,
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

function applyThemeToDocument(theme: Theme) {
  const root = window.document.documentElement;
  root.classList.remove("light", "dark", "rose", "blue", "black", "teal");
  root.classList.add(theme);
  root.style.colorScheme = theme;
  root.style.backgroundColor = theme === "dark" ? "#090909" : "#ffffff";
  const metaThemeColor = window.document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute("content", theme === "dark" ? "#090909" : "#ffffff");
  }
}

export function ThemeProvider({
  children,
  defaultTheme = "dark",
  storageKey = "nejat-digital-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(defaultTheme);

  useEffect(() => {
    let initialTheme: Theme = defaultTheme;
    try {
      const storedTheme = window.localStorage.getItem(storageKey);
      if (storedTheme && VALID_THEMES.includes(storedTheme as Theme)) {
        initialTheme = storedTheme as Theme;
      }
    } catch {
      // Ignore storage read failures in restricted browser contexts
    }
    setThemeState(initialTheme);
    applyThemeToDocument(initialTheme);

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return;
      const next =
        event.newValue && VALID_THEMES.includes(event.newValue as Theme)
          ? (event.newValue as Theme)
          : defaultTheme;
      setThemeState(next);
      applyThemeToDocument(next);
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [storageKey, defaultTheme]);

  const setTheme = (newTheme: Theme) => {
    const resolved: Theme = VALID_THEMES.includes(newTheme) ? newTheme : defaultTheme;
    setThemeState(resolved);
    if (typeof window !== "undefined") {
      applyThemeToDocument(resolved);
      try {
        window.localStorage.setItem(storageKey, resolved);
      } catch {
        // Ignore storage write failures in restricted browser contexts
      }
    }
  };

  const value = {
    theme,
    setTheme,
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)
  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")
  return context
}
