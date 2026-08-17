import { SOS_STATUSES, SOS_TYPES, type SosStatus, type SosType } from "@/lib/sos/types";

export { SOS_STATUSES, SOS_TYPES };

export const SOS_TYPE_META: Record<
  SosType,
  { label: string; detail: string; color: string }
> = {
  ambulance: {
    label: "Ambulance",
    detail: "Medical emergency",
    color: "#22C55E",
  },
  fire: {
    label: "Fire",
    detail: "Structure or grass fire",
    color: "#EF4444",
  },
  police: {
    label: "Police",
    detail: "Crime or security threat",
    color: "#2563EB",
  },
  flood: {
    label: "Flood",
    detail: "Rising water / rescue",
    color: "#38BDF8",
  },
  accident: {
    label: "Accident",
    detail: "Vehicle or workplace",
    color: "#F59E0B",
  },
  other: {
    label: "Other",
    detail: "Unlisted emergency",
    color: "#94A3B8",
  },
};

export const SOS_STATUS_META: Record<
  SosStatus,
  { label: string; detail: string }
> = {
  reported: {
    label: "Reported",
    detail: "Incident record created",
  },
  assigned: {
    label: "Assigned",
    detail: "A responder took the case",
  },
  en_route: {
    label: "Responder En Route",
    detail: "Unit is moving to your pin",
  },
  on_scene: {
    label: "On Scene",
    detail: "Responders have arrived",
  },
  resolved: {
    label: "Resolved",
    detail: "Emergency closed",
  },
};

export const SOS_STATUS_ORDER: SosStatus[] = [
  "reported",
  "assigned",
  "en_route",
  "on_scene",
  "resolved",
];

export const CALAMBA_FALLBACK = {
  lat: 14.211,
  lng: 121.1653,
  label: "Calamba City, Laguna",
};

export function isSosType(value: string): value is SosType {
  return value in SOS_TYPE_META;
}

export function isSosStatus(value: string): value is SosStatus {
  return value in SOS_STATUS_META;
}

export function nextSosStatus(current: SosStatus): SosStatus | null {
  const index = SOS_STATUS_ORDER.indexOf(current);
  if (index < 0 || index === SOS_STATUS_ORDER.length - 1) return null;
  return SOS_STATUS_ORDER[index + 1];
}
