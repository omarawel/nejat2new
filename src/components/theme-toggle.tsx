
"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"

import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label="Toggle theme"
    >
      <Sun className={cn("h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all", theme !== 'light' && "hidden")} />
      <Moon className={cn("h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all", theme !== 'dark' && "hidden")} />
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
