export const colors = {
  primary: "#2563EB",
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",
  background: "#0F172A",
  surface: "#1E293B",
  foreground: "#F8FAFC",
  muted: "#334155",
  mutedForeground: "#94A3B8",
  border: "#334155",
  crime: "#6366F1",
} as const;

export const typeColors = {
  fire: colors.danger,
  flood: colors.primary,
  accident: colors.warning,
  crime: colors.crime,
} as const;

export const typography = {
  kicker: "text-[11px] font-semibold tracking-[0.22em] uppercase text-muted-foreground",
  display: "text-[32px] leading-[1.15] font-bold tracking-tight text-foreground",
  h1: "text-[28px] leading-tight font-bold tracking-tight text-foreground",
  h2: "text-[22px] leading-snug font-bold text-foreground",
  h3: "text-[18px] leading-snug font-semibold text-foreground",
  body: "text-[15px] leading-relaxed text-foreground",
  bodyMuted: "text-[13px] leading-5 text-muted-foreground",
  caption: "text-[11px] leading-4 text-muted-foreground",
} as const;

export const spacing = {
  1: "0.25rem",
  2: "0.5rem",
  3: "0.75rem",
  4: "1rem",
  5: "1.25rem",
  6: "1.5rem",
  8: "2rem",
  10: "2.5rem",
  12: "3rem",
  16: "4rem",
} as const;

export const radii = {
  sm: "8px",
  md: "12px",
  lg: "16px",
  xl: "20px",
  "2xl": "24px",
  full: "9999px",
} as const;

export const shadows = {
  sm: "0 1px 2px rgb(2 6 23 / 28%)",
  md: "0 8px 24px rgb(2 6 23 / 35%)",
  lg: "0 18px 40px rgb(2 6 23 / 45%)",
  nav: "0 -12px 40px rgb(2 6 23 / 55%)",
  glowPrimary: "0 0 0 8px rgb(37 99 235 / 16%), 0 10px 32px rgb(37 99 235 / 32%)",
  glowSuccess: "0 0 0 8px rgb(34 197 94 / 16%), 0 10px 32px rgb(34 197 94 / 28%)",
  glowWarning: "0 0 0 8px rgb(245 158 11 / 16%), 0 10px 32px rgb(245 158 11 / 28%)",
  glowDanger: "0 0 0 8px rgb(239 68 68 / 16%), 0 10px 32px rgb(239 68 68 / 42%)",
} as const;

export type StatusTone = "primary" | "success" | "warning" | "danger" | "info";
