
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
       const storedTheme = localStorage.getItem(storageKey) as Theme | null
        if (storedTheme) {
            setTheme(storedTheme)
        }
    } catch (e) {
         console.error('Failed to get theme from localStorage', e);
    }
  }, [storageKey]);


  useEffect(() => {
    if(isMounted) {
        const root = window.document.documentElement
        
        root.classList.remove("light", "dark", "rose", "blue", "black", "teal");
        root.classList.add(theme);

        localStorage.setItem(storageKey, theme);
    }
  }, [theme, storageKey, isMounted]);


  const value = {
    theme,
    setTheme: (newTheme: Theme) => {
      setTheme(newTheme);
    }
  }

  if (!isMounted) {
    return null;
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
