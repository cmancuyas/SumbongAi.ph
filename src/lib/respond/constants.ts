import type { ResponderKind } from "@/lib/respond/types";
import type { SosType } from "@/lib/sos/types";

export const RESPONDER_KIND_META: Record<
  ResponderKind,
  { label: string; short: string; color: string }
> = {
  firefighter: { label: "Firefighters", short: "BFP", color: "#EF4444" },
  rescue_volunteer: { label: "Rescue Volunteers", short: "Rescue", color: "#F59E0B" },
  ambulance: { label: "Ambulance Teams", short: "EMS", color: "#22C55E" },
  barangay: { label: "Barangay Responders", short: "Brgy", color: "#2563EB" },
};

export const UNIT_TYPES: Record<ResponderKind, SosType[]> = {
  firefighter: ["fire"],
  rescue_volunteer: ["flood", "accident", "other"],
  ambulance: ["ambulance"],
  barangay: ["police", "accident", "other", "flood"],
};

export function severityForType(type: SosType): "critical" | "moderate" {
  return type === "fire" || type === "ambulance" ? "critical" : "moderate";
}

export function isPriorityForUnit(type: SosType, kind: ResponderKind) {
  return UNIT_TYPES[kind].includes(type);
}

export function googleMapsNavigateUrl(lat: number, lng: number) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;
}

export function formatIncidentClock(iso: string) {
  return new Date(iso).toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
