"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, ShieldCheck, ScrollText, BookOpen, Brain } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

const navLabels = {
  de: {
    home: "Home",
    hisnul: "Hisnul Muslim",
    hadith: "Hadith",
    quran: "Koran",
    hafiz: "Koran Hafiz",
  },
  en: {
    home: "Home",
    hisnul: "Hisnul Muslim",
    hadith: "Hadith",
    quran: "Quran",
    hafiz: "Quran Hafiz",
  },
}

export function MobileBottomNav() {
  const pathname = usePathname()
  const { language } = useLanguage()
  const c = navLabels[language] || navLabels.en

  // Hide mobile bottom tab bar inside admin back-office routes
  if (pathname?.startsWith("/admin")) {
    return null
  }

  const items = [
    {
      href: "/",
      label: c.home,
      icon: Home,
      isActive: pathname === "/",
    },
    {
      href: "/hisnul-muslim",
      label: c.hisnul,
      icon: ShieldCheck,
      isActive: pathname?.startsWith("/hisnul-muslim"),
    },
    {
      href: "/hadith",
      label: c.hadith,
      icon: ScrollText,
      isActive:
        pathname?.startsWith("/hadith") ||
        pathname?.startsWith("/hadith-of-the-day"),
    },
    {
      href: "/quran",
      label: c.quran,
      icon: BookOpen,
      isActive: pathname?.startsWith("/quran"),
    },
    {
      href: "/memorization",
      label: c.hafiz,
      icon: Brain,
      isActive: pathname?.startsWith("/memorization"),
    },
  ]

  return (
    <nav
      data-app-chrome="true"
      data-app-bottom-nav="true"
      aria-label={language === "de" ? "Mobile Hauptnavigation" : "Mobile primary navigation"}
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-border/80 bg-background/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] transform-gpu"
    >
      <div className="grid grid-cols-5 h-14 max-w-lg mx-auto">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.isActive ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center min-h-[44px] px-0.5 text-[10px] leading-tight text-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                item.isActive
                  ? "text-primary font-semibold"
                  : "text-muted-foreground hover:text-foreground font-medium"
              )}
            >
              {item.isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-0.5 w-8 rounded-full bg-primary"
                />
              )}
              <Icon className="h-[19px] w-[19px] shrink-0" />
              <span className="mt-0.5 truncate max-w-full">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
