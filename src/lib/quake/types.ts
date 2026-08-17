export const EARTHQUAKE_SOURCES = ["phivolcs", "usgs", "manual"] as const;
export type EarthquakeSource = (typeof EARTHQUAKE_SOURCES)[number];

export const EARTHQUAKE_ALERT_LEVELS = ["info", "watch", "advisory", "warning"] as const;
export type EarthquakeAlertLevel = (typeof EARTHQUAKE_ALERT_LEVELS)[number];

export const FELT_INTENSITIES = ["weak", "light", "moderate", "strong", "violent"] as const;
export type FeltIntensity = (typeof FELT_INTENSITIES)[number];

export const DAMAGE_LEVELS = [
  "no_damage",
  "cracked_walls",
  "fallen_objects",
  "structural_damage",
  "injuries",
] as const;
export type DamageLevel = (typeof DAMAGE_LEVELS)[number];

export type Earthquake = {
  id: string;
  source: EarthquakeSource;
  source_event_id: string;
  magnitude: number;
  depth_km: number | null;
  lat: number;
  lng: number;
  location_label: string;
  occurred_at: string;
  bulletin_url: string | null;
  alert_level: EarthquakeAlertLevel;
  felt_count: number;
  damage_count: number;
  created_at: string;
  updated_at: string;
};

export type EarthquakeReport = {
  id: string;
  earthquake_id: string | null;
  reporter_id: string;
  reporter_name?: string;
  intensity: FeltIntensity;
  description: string;
  lat: number;
  lng: number;
  accuracy_m: number | null;
  location_label: string | null;
  created_at: string;
};

export type EarthquakeDamageReport = {
  id: string;
  earthquake_id: string | null;
  felt_report_id: string | null;
  reporter_id: string;
  reporter_name?: string;
  damage: DamageLevel;
  description: string;
  lat: number;
  lng: number;
  location_label: string | null;
  created_at: string;
};

export type EarthquakeDetail = Earthquake & {
  reports: EarthquakeReport[];
  damage_reports: EarthquakeDamageReport[];
};

export type CreateFeltInput = {
  intensity: FeltIntensity;
  description: string;
  lat: number;
  lng: number;
  accuracy_m?: number | null;
  location_label?: string | null;
  earthquake_id?: string | null;
  damage?: DamageLevel | null;
};

export type EarthquakeActor = {
  id: string;
  role: "citizen" | "responder" | "admin";
  name: string;
};

export type OfficialQuakeDraft = {
  source: EarthquakeSource;
  source_event_id: string;
  magnitude: number;
  depth_km: number | null;
  lat: number;
  lng: number;
  location_label: string;
  occurred_at: string;
  bulletin_url: string | null;
};

export type EarthquakeAnalytics = {
  official24h: number;
  official7d: number;
  felt24h: number;
  damage24h: number;
  maxMagnitude7d: number | null;
  latest: Earthquake | null;
  alerts: Earthquake[];
  byIntensity: { key: FeltIntensity; count: number }[];
  byDamage: { key: DamageLevel; count: number }[];
  trend: { date: string; label: string; official: number; felt: number }[];
};

export type EarthquakeFeed = {
  earthquakes: Earthquake[];
  reports: EarthquakeReport[];
  damage: EarthquakeDamageReport[];
  synced_at: string;
  sources: { phivolcs: boolean; usgs: boolean };
};
