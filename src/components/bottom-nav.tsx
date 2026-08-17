"use client"

import { Bell, House, Map, Radio, UserRound } from "lucide-react"

import { AppNav, type NavItem } from "@/components/ui/app-nav"
import { useRole } from "@/hooks/use-role"

export function BottomNav() {
  const { isStaff } = useRole()

  const items: NavItem[] = [
    { href: "/", label: "Home", icon: House },
    { href: "/map", label: "Map", icon: Map },
    isStaff
      ? { href: "/respond", label: "Dispatch", icon: Radio }
      : { href: "/alerts", label: "Alerts", icon: Bell },
    { href: "/profile", label: "Profile", icon: UserRound },
  ]

  return <AppNav items={items} />
}
