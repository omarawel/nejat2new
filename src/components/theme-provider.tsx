
"use client"

import React, { createContext, useContext, useEffect, useState } from "react"

type Theme = "dark" | "light" | "rose" | "blue" | "black" | "teal";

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

// This script is injected into the head to prevent FOUC (Flash of Unstyled Content)
const themeScript = (storageKey: string, defaultTheme: Theme) => `
  (function() {
    try {
      const theme = localStorage.getItem('${storageKey}') || '${defaultTheme}';
      const root = window.document.documentElement;
      root.classList.add(theme);
    } catch (e) {
      console.error('Failed to set theme from localStorage', e);
    }
  })();
`;


const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

export function ThemeProvider({
  children,
  defaultTheme = "dark",
  storageKey = "nejat-digital-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(() => {
     if (typeof window === 'undefined') {
      return defaultTheme;
    }
    return (localStorage.getItem(storageKey) as Theme | null) || defaultTheme
  });

  useEffect(() => {
    const root = window.document.documentElement
    
    root.classList.remove("light", "dark", "rose", "blue", "black", "teal");
    root.classList.add(theme);

    localStorage.setItem(storageKey, theme);
  }, [theme, storageKey]);


  const value = {
    theme,
    setTheme: (newTheme: Theme) => {
      setTheme(newTheme);
    }
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
       <script
        dangerouslySetInnerHTML={{
          __html: themeScript(storageKey, defaultTheme),
        }}
      />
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
