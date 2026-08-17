export const AUTH_PATHS = {
  login: "/login",
  register: "/register",
  onboarding: "/onboarding",
  unauthorized: "/unauthorized",
  callback: "/auth/callback",
  signOut: "/auth/sign-out",
} as const;

export const DEFAULT_AFTER_LOGIN = "/";

export const PUBLIC_PATHS = [
  AUTH_PATHS.login,
  AUTH_PATHS.register,
  AUTH_PATHS.callback,
  AUTH_PATHS.unauthorized,
  "/auth/confirm",
];

export function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function isAuthEntryPath(pathname: string) {
  return pathname === AUTH_PATHS.login || pathname === AUTH_PATHS.register;
}

export function isOnboardingPath(pathname: string) {
  return pathname === AUTH_PATHS.onboarding;
}

export function isAdminPath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

export function getSafeNextPath(next: string | null | undefined) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return DEFAULT_AFTER_LOGIN;
  }
  return next;
}
