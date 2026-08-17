"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { LucideIcon } from "lucide-react"
import { Bell, House, Map, UserRound } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type NavItem = {
  href: string
  label: string
  icon: LucideIcon
}

export const defaultNavItems: NavItem[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/map", label: "Map", icon: Map },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/profile", label: "Profile", icon: UserRound },
]

export function AppNav({
  items = defaultNavItems,
  sosHref = "/sos",
  className,
}: {
  items?: NavItem[]
  sosHref?: string
  className?: string
}) {
  const pathname = usePathname()
  const left = items.slice(0, 2)
  const right = items.slice(2)
  const showDockedSos = pathname !== "/"

  return (
    <nav
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
        className
      )}
    >
      <div className="pointer-events-auto relative mx-auto flex h-[72px] items-end justify-between rounded-[28px] border border-border bg-surface/92 px-3 pb-2.5 shadow-nav backdrop-blur-xl">
        {left.map((item) => (
          <NavLink key={item.href} item={item} active={isActive(pathname, item.href)} />
        ))}
        {showDockedSos ? (
          <Link
            href={sosHref}
            aria-label="Report incident SOS"
            className={cn(
              buttonVariants({ variant: "sos", size: "sos" }),
              "relative -top-6"
            )}
          >
            SOS
          </Link>
        ) : (
          <span className="w-14" aria-hidden="true" />
        )}
        {right.map((item) => (
          <NavLink key={item.href} item={item} active={isActive(pathname, item.href)} />
        ))}
      </div>
    </nav>
  )
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 w-14 flex-col items-center justify-center gap-1 pb-1 text-[11px] font-medium",
        active ? "text-foreground" : "text-muted-foreground"
      )}
    >
      <Icon className={cn("size-5", active && "text-primary")} strokeWidth={1.6} />
      {item.label}
    </Link>
  )
}

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href)
}
