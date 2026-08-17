"use client";

import { hasRole } from "@/lib/auth/roles";
import { useAuth } from "@/hooks/use-auth";
import type { UserRole } from "@/lib/supabase/types";

export function RequireRole({
  roles,
  children,
  fallback = null,
}: {
  roles: UserRole | UserRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <p className="px-4 pt-10 text-sm text-muted-foreground">Checking access…</p>
    );
  }

  if (!hasRole(profile?.role, roles)) {
    return fallback;
  }

  return children;
}
