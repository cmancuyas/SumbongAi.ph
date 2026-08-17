import type { UserRole } from "@/lib/supabase/types";

export const ROLES = ["citizen", "responder", "admin"] as const;

export const ROLE_LABELS: Record<UserRole, string> = {
  citizen: "Citizen",
  responder: "Responder",
  admin: "Admin",
};

export type Permission =
  | "reportIncident"
  | "confirmIncident"
  | "viewAlerts"
  | "dispatchResponders"
  | "moderateReports"
  | "viewAllProfiles"
  | "manageUsers"
  | "manageRoles";

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  citizen: ["reportIncident", "confirmIncident", "viewAlerts"],
  responder: [
    "reportIncident",
    "confirmIncident",
    "viewAlerts",
    "dispatchResponders",
    "moderateReports",
    "viewAllProfiles",
  ],
  admin: [
    "reportIncident",
    "confirmIncident",
    "viewAlerts",
    "dispatchResponders",
    "moderateReports",
    "viewAllProfiles",
    "manageUsers",
    "manageRoles",
  ],
};

export function hasPermission(role: UserRole | null | undefined, permission: Permission) {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function hasRole(
  current: UserRole | null | undefined,
  allowed: UserRole | UserRole[],
) {
  if (!current) return false;
  const list = Array.isArray(allowed) ? allowed : [allowed];
  return list.includes(current);
}

export function isStaff(role: UserRole | null | undefined) {
  return hasRole(role, ["responder", "admin"]);
}

export function isProfileComplete(metadata: Record<string, unknown> | undefined) {
  if (!metadata) return false;
  if (metadata.profile_complete === true || metadata.profile_complete === "true") {
    return true;
  }

  const fullName = String(metadata.full_name ?? metadata.name ?? "").trim();
  const mobile = String(metadata.mobile_number ?? "").trim();
  const location = String(metadata.location ?? "").trim();

  return Boolean(fullName && mobile && location);
}
