"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Clock, BookOpen, Newspaper, LayoutGrid, UserCircle } from "lucide-react"
import { useAuthState } from "react-firebase-hooks/auth"
import { auth } from "@/lib/firebase"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

const navLabels = {
  de: {
    today: "Heute",
    prayer: "Gebet",
    quran: "Koran",
    journal: "Magazin",
    dashboard: "Dashboard",
    account: "Anmelden",
  },
  en: {
    today: "Today",
    prayer: "Prayer",
    quran: "Quran",
    journal: "Journal",
    dashboard: "Dashboard",
    account: "Sign in",
  },
}

export function MobileBottomNav() {
  const pathname = usePathname()
  const { language } = useLanguage()
  const [user] = useAuthState(auth)
  const c = navLabels[language] || navLabels.en

  // Hide mobile bottom tab bar inside admin back-office routes
  if (pathname?.startsWith("/admin")) {
    return null
  }

  const items = [
    {
      href: "/",
      label: c.today,
      icon: Home,
      isActive: pathname === "/",
    },
    {
      href: "/prayer-times",
      label: c.prayer,
      icon: Clock,
      isActive:
        pathname === "/prayer-times" ||
        pathname?.startsWith("/azan") ||
        pathname?.startsWith("/compass"),
    },
    {
      href: "/quran",
      label: c.quran,
      icon: BookOpen,
      isActive: pathname?.startsWith("/quran") || pathname?.startsWith("/hadith"),
    },
    {
      href: "/blog",
      label: c.journal,
      icon: Newspaper,
      isActive:
        pathname?.startsWith("/blog") ||
        pathname?.startsWith("/khutbah-of-the-week"),
    },
    user
      ? {
          href: "/dashboard",
          label: c.dashboard,
          icon: LayoutGrid,
          isActive:
            pathname?.startsWith("/dashboard") ||
            pathname?.startsWith("/profile"),
        }
      : {
          href: "/login",
          label: c.account,
          icon: UserCircle,
          isActive: pathname === "/login" || pathname === "/signup",
        },
  ]

  return (
    <nav
      data-app-chrome="true"
      aria-label={language === "de" ? "Mobile Hauptnavigation" : "Mobile primary navigation"}
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-border/80 bg-background/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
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
                "relative flex flex-col items-center justify-center min-h-[44px] px-1 text-[11px] leading-tight transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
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
              <Icon className="h-[20px] w-[20px] shrink-0" />
              <span className="mt-0.5 truncate max-w-full">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
