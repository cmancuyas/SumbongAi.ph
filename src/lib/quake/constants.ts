import { CALAMBA_CENTER } from "@/lib/maps/geo";
import {
  DAMAGE_LEVELS,
  EARTHQUAKE_ALERT_LEVELS,
  FELT_INTENSITIES,
  type DamageLevel,
  type EarthquakeAlertLevel,
  type FeltIntensity,
} from "@/lib/quake/types";

export { DAMAGE_LEVELS, EARTHQUAKE_ALERT_LEVELS, FELT_INTENSITIES };

export const QUAKE_MARKER_COLOR = "#F59E0B";

export const FELT_INTENSITY_META: Record<
  FeltIntensity,
  { label: string; detail: string; color: string; weight: number }
> = {
  weak: {
    label: "Weak",
    detail: "Barely felt. Hanging objects may swing.",
    color: "#FDE68A",
    weight: 1,
  },
  light: {
    label: "Light",
    detail: "Felt indoors. Light objects rattle.",
    color: "#FBBF24",
    weight: 2,
  },
  moderate: {
    label: "Moderate",
    detail: "Felt by many. Windows rattle, standing is unsteady.",
    color: "#F59E0B",
    weight: 3,
  },
  strong: {
    label: "Strong",
    detail: "Hard to stand. Furniture moves. Some cracks possible.",
    color: "#EA580C",
    weight: 4,
  },
  violent: {
    label: "Violent",
    detail: "Panic. Heavy damage likely. Drop, cover, and hold.",
    color: "#B91C1C",
    weight: 5,
  },
};

export const DAMAGE_META: Record<
  DamageLevel,
  { label: string; detail: string; color: string; rank: number }
> = {
  no_damage: {
    label: "No Damage",
    detail: "Shaking only. Nothing broken.",
    color: "#22C55E",
    rank: 1,
  },
  cracked_walls: {
    label: "Cracked Walls",
    detail: "Hairline or plaster cracks on walls.",
    color: "#FBBF24",
    rank: 2,
  },
  fallen_objects: {
    label: "Fallen Objects",
    detail: "Items fell from shelves or walls.",
    color: "#F59E0B",
    rank: 3,
  },
  structural_damage: {
    label: "Structural Damage",
    detail: "Columns, beams, or roofs are compromised.",
    color: "#EA580C",
    rank: 4,
  },
  injuries: {
    label: "Injuries",
    detail: "People are hurt. Call emergency services.",
    color: "#EF4444",
    rank: 5,
  },
};

export const ALERT_META: Record<
  EarthquakeAlertLevel,
  { label: string; detail: string; color: string }
> = {
  info: {
    label: "Recorded",
    detail: "Logged from the official seismic network",
    color: "#94A3B8",
  },
  watch: {
    label: "Watch",
    detail: "Felt shaking is possible in Calamba",
    color: "#FBBF24",
  },
  advisory: {
    label: "Advisory",
    detail: "Check for damage and stay away from weak structures",
    color: "#F59E0B",
  },
  warning: {
    label: "Warning",
    detail: "Strong shaking. Drop, cover, hold. Expect aftershocks.",
    color: "#EF4444",
  },
};

export const PH_BBOX = {
  minLatitude: 4.5,
  maxLatitude: 21.2,
  minLongitude: 116,
  maxLongitude: 127,
};

export const CALAMBA_QUAKE = CALAMBA_CENTER;

export const PHIVOLCS_LATEST_URL = "https://earthquake.phivolcs.dost.gov.ph/";
export const USGS_FDSN_URL = "https://earthquake.usgs.gov/fdsnws/event/1/query";

export function isFeltIntensity(value: string): value is FeltIntensity {
  return value in FELT_INTENSITY_META;
}

export function isDamageLevel(value: string): value is DamageLevel {
  return value in DAMAGE_META;
}

export function isAlertLevel(value: string): value is EarthquakeAlertLevel {
  return value in ALERT_META;
}

export function alertLevelFor(magnitude: number, distanceKm: number): EarthquakeAlertLevel {
  const near = distanceKm <= 120;
  if (magnitude >= 6 || (near && magnitude >= 5.5)) return "warning";
  if (magnitude >= 5 || (near && magnitude >= 4.5)) return "advisory";
  if (magnitude >= 4 || (near && magnitude >= 3.5)) return "watch";
  return "info";
}

export function epicenterIconUrl(color = QUAKE_MARKER_COLOR) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56">
      <circle cx="28" cy="28" r="24" fill="${color}" fill-opacity="0.18"/>
      <circle cx="28" cy="28" r="14" fill="${color}" fill-opacity="0.35"/>
      <path d="M28 10 L32.2 22.4 H45 L34.4 30.1 L38.6 42.8 L28 35.2 L17.4 42.8 L21.6 30.1 L11 22.4 H23.8 Z" fill="${color}" stroke="#0F172A" stroke-width="1.4"/>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function intensityDotUrl(color: string) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
      <circle cx="14" cy="14" r="12" fill="${color}" fill-opacity="0.28"/>
      <circle cx="14" cy="14" r="7" fill="${color}" stroke="#0F172A" stroke-width="2"/>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
