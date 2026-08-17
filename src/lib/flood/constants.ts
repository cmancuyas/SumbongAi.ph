import { CALAMBA_FALLBACK } from "@/lib/sos/constants";
import {
  FLOOD_LEVELS,
  FLOOD_STATUSES,
  type FloodLevel,
  type FloodReportStatus,
} from "@/lib/flood/types";

export { FLOOD_LEVELS, FLOOD_STATUSES, CALAMBA_FALLBACK };

export const FLOOD_MARKER_COLOR = "#38BDF8";

export const FLOOD_LEVEL_META: Record<
  FloodLevel,
  { label: string; detail: string; color: string; rank: number }
> = {
  passable: {
    label: "Passable",
    detail: "Shallow water. Vehicles can still pass.",
    color: "#7DD3FC",
    rank: 1,
  },
  knee_deep: {
    label: "Knee Deep",
    detail: "Water around the knees. Walk with caution.",
    color: "#38BDF8",
    rank: 2,
  },
  waist_deep: {
    label: "Waist Deep",
    detail: "Water at the waist. Avoid crossing.",
    color: "#2563EB",
    rank: 3,
  },
  dangerous: {
    label: "Dangerous",
    detail: "Swift or high water. Stay inside and wait for rescue.",
    color: "#1D4ED8",
    rank: 4,
  },
};

export const FLOOD_STATUS_META: Record<
  FloodReportStatus,
  { label: string; detail: string }
> = {
  active: {
    label: "Active",
    detail: "Water is still on the street",
  },
  receding: {
    label: "Receding",
    detail: "Water is going down",
  },
  resolved: {
    label: "Resolved",
    detail: "Road is clear",
  },
};

export const MAX_FLOOD_PHOTOS = 6;
export const MAX_FLOOD_DESCRIPTION = 800;

export function isFloodLevel(value: string): value is FloodLevel {
  return value in FLOOD_LEVEL_META;
}

export function isFloodStatus(value: string): value is FloodReportStatus {
  return value in FLOOD_STATUS_META;
}

export function floodMarkerColor(level: FloodLevel) {
  return FLOOD_LEVEL_META[level].color;
}
