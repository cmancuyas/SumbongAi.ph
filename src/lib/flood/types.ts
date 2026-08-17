export const FLOOD_LEVELS = [
  "passable",
  "knee_deep",
  "waist_deep",
  "dangerous",
] as const;

export type FloodLevel = (typeof FLOOD_LEVELS)[number];

export const FLOOD_STATUSES = ["active", "receding", "resolved"] as const;

export type FloodReportStatus = (typeof FLOOD_STATUSES)[number];

export type FloodPhoto = {
  id: string;
  report_id: string;
  reporter_id: string;
  storage_path: string;
  public_url: string;
  sort_order: number;
  created_at: string;
};

export type FloodConfirmation = {
  id: string;
  report_id: string;
  user_id: string;
  created_at: string;
};

export type FloodReport = {
  id: string;
  reporter_id: string;
  reporter_name?: string;
  level: FloodLevel;
  status: FloodReportStatus;
  description: string;
  lat: number;
  lng: number;
  accuracy_m: number | null;
  location_label: string | null;
  confirmation_count: number;
  photo_count: number;
  created_at: string;
  updated_at: string;
};

export type FloodReportDetail = FloodReport & {
  photos: FloodPhoto[];
  confirmed_by_me: boolean;
  is_own_report: boolean;
};

export type CreateFloodInput = {
  level: FloodLevel;
  description: string;
  lat: number;
  lng: number;
  accuracy_m?: number | null;
  location_label?: string | null;
  photo_urls?: string[];
};

export type FloodActor = {
  id: string;
  role: "citizen" | "responder" | "admin";
  name: string;
};
