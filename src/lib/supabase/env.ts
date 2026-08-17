export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  return { url, anonKey, siteUrl };
}

export function isSupabaseConfigured() {
  const { url, anonKey } = getSupabaseEnv();
  return Boolean(
    url &&
      anonKey &&
      url.startsWith("http") &&
      !url.includes("YOUR_PROJECT"),
  );
}

export function isDemoMode() {
  return !isSupabaseConfigured() && process.env.NODE_ENV !== "production";
}

export function requireSupabaseEnv() {
  const { url, anonKey, siteUrl } = getSupabaseEnv();

  if (!isSupabaseConfigured() || !url || !anonKey) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  return { url, anonKey, siteUrl };
}
