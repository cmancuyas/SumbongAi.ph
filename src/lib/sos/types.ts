export const SOS_TYPES = [
  "ambulance",
  "fire",
  "police",
  "flood",
  "accident",
  "other",
] as const;

export type SosType = (typeof SOS_TYPES)[number];

export const SOS_STATUSES = [
  "reported",
  "assigned",
  "en_route",
  "on_scene",
  "resolved",
] as const;

export type SosStatus = (typeof SOS_STATUSES)[number];

export type SosIncident = {
  id: string;
  reporter_id: string;
  type: SosType;
  status: SosStatus;
  lat: number;
  lng: number;
  accuracy_m: number | null;
  location_label: string | null;
  notes: string | null;
  assigned_responder_id: string | null;
  notified_count: number;
  created_at: string;
  updated_at: string;
};

export type SosStatusEvent = {
  id: string;
  incident_id: string;
  status: SosStatus;
  detail: string | null;
  actor_id: string | null;
  created_at: string;
};

export type SosNotification = {
  id: string;
  incident_id: string;
  recipient_id: string;
  title: string;
  body: string;
  read_at: string | null;
  created_at: string;
};

export type SosIncidentDetail = SosIncident & {
  events: SosStatusEvent[];
  notifications: SosNotification[];
};

export type CreateSosInput = {
  type: SosType;
  lat: number;
  lng: number;
  accuracy_m?: number | null;
  location_label?: string | null;
  notes?: string | null;
};

export type SosActor = {
  id: string;
  role: "citizen" | "responder" | "admin";
  name: string;
};
