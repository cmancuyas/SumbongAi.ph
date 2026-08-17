"use client";

import { hasRole } from "@/lib/auth/roles";
import type { UserRole } from "@/lib/supabase/types";
import { useAuth } from "@/hooks/use-auth";

export function useRole() {
  const { profile, loading } = useAuth();
  const role = profile?.role ?? null;

  return {
    role,
    loading,
    isCitizen: role === "citizen",
    isResponder: role === "responder",
    isAdmin: role === "admin",
    isStaff: role === "responder" || role === "admin",
    hasRole: (allowed: UserRole | UserRole[]) => hasRole(role, allowed),
  };
}
