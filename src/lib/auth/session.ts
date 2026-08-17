import { redirect } from "next/navigation";

import { AUTH_PATHS } from "@/lib/auth/routes";
import { hasRole } from "@/lib/auth/roles";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { UserRole } from "@/lib/supabase/types";

export async function getSessionUser() {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export async function getCurrentProfile() {
  const user = await getSessionUser();
  if (!user) return null;

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return data;
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) {
    redirect(AUTH_PATHS.login);
  }
  return user;
}

export async function requireProfile() {
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect(AUTH_PATHS.login);
  }
  return profile;
}

export async function requireRole(allowed: UserRole | UserRole[]) {
  const profile = await requireProfile();
  if (!hasRole(profile.role, allowed)) {
    redirect(AUTH_PATHS.unauthorized);
  }
  return profile;
}
