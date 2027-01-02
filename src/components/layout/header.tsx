"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { User, onAuthStateChanged, signOut } from "firebase/auth"
import {
  LogOut,
  UserCircle,
  LayoutGrid,
  Shield,
  WifiOff,
} from "lucide-react"

import { ThemeToggle } from "@/components/theme-toggle"
import { LanguageToggle } from "@/components/language-toggle"
import { Button } from "../ui/button"
import { auth } from "@/lib/firebase"
import { useToast } from "@/hooks/use-toast"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useLanguage } from "../language-provider"
import { isAdmin } from "@/lib/admin"
import { QuotaDisplay } from "../quota-display"
import { Skeleton } from "../ui/skeleton"
import { useOnlineStatus } from "@/hooks/use-online-status"
import { useSubscription } from "@/hooks/use-subscription"
import { NejatLogo } from "@/components/nejat-logo"
import { cn } from "@/lib/utils"

const content = {
  de: {
    myAccount: "Mein Konto",
    profile: "Profil & Sprache",
    dashboard: "Mein Dashboard",
    admin: "Admin",
    logout: "Abmelden",
    loggedOut: "Abgemeldet",
    loggedOutSuccess: "Sie wurden erfolgreich abgemeldet.",
    logoutFailed: "Abmeldung fehlgeschlagen",
    logoutError: "Beim Abmelden ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.",
    user: "Benutzer",
    offline: "Offline",
    nav: {
      prayer: "Gebetszeiten",
      quran: "Koran",
      hadith: "Hadith",
      blog: "Magazin",
      khutbah: "Khutbah",
    },
  },
  en: {
    myAccount: "My Account",
    profile: "Profile & Language",
    dashboard: "My Dashboard",
    admin: "Admin",
    logout: "Log out",
    loggedOut: "Logged Out",
    loggedOutSuccess: "You have been successfully logged out.",
    logoutFailed: "Logout Failed",
    logoutError: "An error occurred while logging out. Please try again.",
    user: "User",
    offline: "Offline",
    nav: {
      prayer: "Prayer Times",
      quran: "Quran",
      hadith: "Hadith",
      blog: "Journal",
      khutbah: "Khutbah",
    },
  },
}

export function AppHeader() {
  const [user, setUser] = useState<User | null>(null)
  const [userIsAdmin, setUserIsAdmin] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const { toast } = useToast()
  const { language } = useLanguage()
  const isOnline = useOnlineStatus()
  const { isPro, loading: subLoading } = useSubscription()
  const c = content[language as keyof typeof content] || content.de

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser)
      if (currentUser) {
        try {
          const adminStatus = await isAdmin(currentUser.uid)
          setUserIsAdmin(adminStatus)
        } catch {
          setUserIsAdmin(false)
        }
      } else {
        setUserIsAdmin(false)
      }
    })
    return () => unsubscribe()
  }, [])

  const handleLogout = async () => {
    try {
      await signOut(auth)
      toast({
        title: c.loggedOut,
        description: c.loggedOutSuccess,
      })
      router.push("/login")
    } catch {
      toast({
        variant: "destructive",
        title: c.logoutFailed,
        description: c.logoutError,
      })
    }
  }

  const getInitials = (name?: string | null) => {
    if (!name) return ""
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
  }

  const isLoading = subLoading && !!user

  const navLinks = [
    { href: "/prayer-times", label: c.nav.prayer },
    { href: "/quran", label: c.nav.quran },
    { href: "/hadith", label: c.nav.hadith },
    { href: "/blog", label: c.nav.blog },
    { href: "/khutbah-of-the-week", label: c.nav.khutbah },
  ]

  return (
    <header
      data-app-chrome="true"
      data-app-header="true"
      className="fixed top-0 left-0 right-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-md pt-[env(safe-area-inset-top)] transform-gpu"
    >
      <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          aria-label="Nejat Pro"
        >
          <NejatLogo size="md" />
        </Link>

        <nav
          aria-label={language === "de" ? "Hauptnavigation" : "Primary navigation"}
          className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground"
        >
          {navLinks.map((link) => {
            const active =
              pathname === link.href ||
              (link.href !== "/" && pathname?.startsWith(link.href))
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-foreground",
                  active && "text-primary font-semibold underline underline-offset-8 decoration-2"
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!isOnline && (
            <div className="flex items-center gap-1 text-xs font-medium text-destructive mr-1 whitespace-nowrap">
              <WifiOff className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{c.offline}</span>
            </div>
          )}

          <LanguageToggle />
          <ThemeToggle />

          {isLoading ? (
            <Skeleton className="h-9 w-24 rounded-md" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-2 px-2 min-h-[40px] whitespace-nowrap shrink-0"
                >
                  <Avatar className="h-7 w-7 sm:h-8 sm:w-8">
                    <AvatarImage
                      src={user.photoURL ?? undefined}
                      alt={user.displayName ?? ""}
                    />
                    <AvatarFallback>{getInitials(user.displayName) || "U"}</AvatarFallback>
                  </Avatar>
                  <div className="hidden lg:flex flex-col items-start leading-tight text-left">
                    <span className="text-sm font-medium max-w-[120px] truncate">
                      {user.displayName || c.user}
                    </span>
                    {isPro && (
                      <span className="text-[10px] text-primary font-semibold">
                        Pro
                      </span>
                    )}
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>{c.myAccount}</DropdownMenuLabel>
                <div className="px-2 py-1.5">
                  <QuotaDisplay showUpgradeButton={!isPro} />
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/dashboard")}>
                  <LayoutGrid className="mr-2 h-4 w-4" />
                  <span>{c.dashboard}</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push("/profile")}>
                  <UserCircle className="mr-2 h-4 w-4" />
                  <span>{c.profile}</span>
                </DropdownMenuItem>
                {userIsAdmin && (
                  <DropdownMenuItem onClick={() => router.push("/admin/dashboard")}>
                    <Shield className="mr-2 h-4 w-4" />
                    <span>{c.admin}</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>{c.logout}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </div>
    </header>
  )
}
