"use client"

import { usePathname } from "next/navigation"

import { BottomNav } from "@/components/bottom-nav"
import { AUTH_PATHS } from "@/lib/auth/routes"

const AUTH_CHROME_PATHS = [
  AUTH_PATHS.login,
  AUTH_PATHS.register,
  AUTH_PATHS.onboarding,
  AUTH_PATHS.unauthorized,
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isCatalog = pathname.startsWith("/design-system")
  const isAdminChrome = pathname === "/admin" || pathname.startsWith("/admin/")
  const isAuthChrome = AUTH_CHROME_PATHS.some((path) => pathname === path) || pathname.startsWith("/auth/")
  const isSosChrome = pathname === "/sos" || pathname.startsWith("/sos/");
  const isFloodForm = pathname === "/flood/new";
  const isQuakeForm = pathname === "/quake/new";

  if (isCatalog || isAdminChrome) {
    return <div className="min-h-dvh bg-background">{children}</div>
  }

  return (
    <div className="min-h-dvh bg-background">
      <div className="relative mx-auto min-h-dvh w-full max-w-[430px] overflow-hidden bg-background md:border-x md:border-border">
        <div className={isAuthChrome || isSosChrome || isFloodForm || isQuakeForm ? "min-h-dvh" : "min-h-dvh pb-[118px]"}>
          <main id="main-content">{children}</main>
        </div>
        {isAuthChrome || isSosChrome || isFloodForm || isQuakeForm ? null : <BottomNav />}
      </div>
    </div>
  )
}
