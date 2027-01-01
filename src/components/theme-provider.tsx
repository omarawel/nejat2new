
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

export function ThemeProvider({
  children,
  defaultTheme = "dark",
  storageKey = "nejat-digital-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(defaultTheme);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    try {
      const storedTheme = localStorage.getItem(storageKey);
      if (storedTheme && VALID_THEMES.includes(storedTheme as Theme)) {
        setTheme(storedTheme as Theme);
      } else {
        setTheme(defaultTheme);
      }
    } catch {
      // Ignore storage read failures in restricted browser contexts
    }
  }, [storageKey, defaultTheme]);


  useEffect(() => {
    if (isMounted) {
      const root = window.document.documentElement;
      root.classList.remove("light", "dark", "rose", "blue", "black", "teal");
      root.classList.add(theme);
      try {
        localStorage.setItem(storageKey, theme);
      } catch {
        // Ignore storage write failures in restricted browser contexts
      }
    }
  }, [theme, storageKey, isMounted]);


  const value = {
    theme,
    setTheme: (newTheme: Theme) => {
      setTheme(VALID_THEMES.includes(newTheme) ? newTheme : defaultTheme);
    }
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
