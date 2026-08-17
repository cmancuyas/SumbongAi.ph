"use client";

import { hasPermission, type Permission } from "@/lib/auth/roles";
import { useAuth } from "@/hooks/use-auth";

export function usePermission(permission: Permission) {
  const { profile, loading } = useAuth();

  return {
    allowed: hasPermission(profile?.role, permission),
    loading,
  };
}

export function usePermissions() {
  const { profile } = useAuth();

  return {
    can: (permission: Permission) => hasPermission(profile?.role, permission),
  };
}
