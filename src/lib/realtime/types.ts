import type { AnnouncementPriority, PublishStatus } from "@/lib/admin/types";
import type { FloodLevel, FloodReportStatus } from "@/lib/flood/types";
import type {
  DamageLevel,
  EarthquakeAlertLevel,
  EarthquakeSource,
  FeltIntensity,
} from "@/lib/quake/types";
import type { RealtimeEventName } from "@/lib/realtime/events";
import { REALTIME_EVENTS } from "@/lib/realtime/events";
import type { SosStatus, SosType } from "@/lib/sos/types";

export type RealtimeSource = "supabase" | "memory" | "broadcast";

export type RealtimeTransport = "supabase" | "sse" | "poll" | "offline";

export type RealtimeConnectionStatus =
  | "connecting"
  | "live"
  | "reconnecting"
  | "offline";

export type RealtimeConnection = {
  status: RealtimeConnectionStatus;
  transport: RealtimeTransport;
  lastEventAt: string | null;
  lastEventType: RealtimeEventName | null;
};

export type SosIncidentSnapshot = {
  id: string;
  type: SosType;
  status: SosStatus;
  lat: number;
  lng: number;
  location_label: string | null;
  notes: string | null;
  assigned_responder_id: string | null;
  reporter_id?: string;
  created_at?: string;
  updated_at?: string;
};

export type AnnouncementSnapshot = {
  id: string;
  title: string;
  body: string;
  source: string;
  priority: AnnouncementPriority;
  status: PublishStatus;
  published_at: string | null;
  created_at?: string;
};

type RealtimeEnvelope = {
  id: string;
  at: string;
  source: RealtimeSource;
};

export type NewIncidentEvent = RealtimeEnvelope & {
  type: typeof REALTIME_EVENTS.NEW_INCIDENT;
  incidentId: string;
  incident: SosIncidentSnapshot;
};

export type IncidentUpdateEvent = RealtimeEnvelope & {
  type: typeof REALTIME_EVENTS.INCIDENT_UPDATE;
  incidentId: string;
  status: SosStatus;
  incident: SosIncidentSnapshot;
};

export type ResponderAssignedEvent = RealtimeEnvelope & {
  type: typeof REALTIME_EVENTS.RESPONDER_ASSIGNED;
  incidentId: string;
  assignedResponderId: string;
  incident: SosIncidentSnapshot;
};

export type AnnouncementPostedEvent = RealtimeEnvelope & {
  type: typeof REALTIME_EVENTS.ANNOUNCEMENT_POSTED;
  announcementId: string;
  announcement: AnnouncementSnapshot;
};

export type FloodReportSnapshot = {
  id: string;
  reporter_id: string;
  level: FloodLevel;
  status: FloodReportStatus;
  description: string;
  lat: number;
  lng: number;
  location_label: string | null;
  confirmation_count: number;
  photo_count: number;
  created_at?: string;
  updated_at?: string;
};

export type FloodNewEvent = RealtimeEnvelope & {
  type: typeof REALTIME_EVENTS.FLOOD_NEW;
  reportId: string;
  report: FloodReportSnapshot;
};

export type FloodUpdateEvent = RealtimeEnvelope & {
  type: typeof REALTIME_EVENTS.FLOOD_UPDATE;
  reportId: string;
  status: FloodReportStatus;
  report: FloodReportSnapshot;
};

export type FloodConfirmedEvent = RealtimeEnvelope & {
  type: typeof REALTIME_EVENTS.FLOOD_CONFIRMED;
  reportId: string;
  confirmationCount: number;
  report: FloodReportSnapshot;
};

export type EarthquakeSnapshot = {
  id: string;
  source: EarthquakeSource;
  magnitude: number;
  depth_km: number | null;
  lat: number;
  lng: number;
  location_label: string;
  occurred_at: string;
  alert_level: EarthquakeAlertLevel;
  felt_count: number;
  damage_count: number;
};

export type FeltReportSnapshot = {
  id: string;
  earthquake_id: string | null;
  intensity: FeltIntensity;
  lat: number;
  lng: number;
  location_label: string | null;
  description: string;
  created_at?: string;
};

export type DamageReportSnapshot = {
  id: string;
  earthquake_id: string | null;
  damage: DamageLevel;
  lat: number;
  lng: number;
  location_label: string | null;
  description: string;
  created_at?: string;
};

export type QuakeNewEvent = RealtimeEnvelope & {
  type: typeof REALTIME_EVENTS.QUAKE_NEW;
  earthquakeId: string;
  earthquake: EarthquakeSnapshot;
};

export type QuakeAlertEvent = RealtimeEnvelope & {
  type: typeof REALTIME_EVENTS.QUAKE_ALERT;
  earthquakeId: string;
  earthquake: EarthquakeSnapshot;
};

export type QuakeFeltEvent = RealtimeEnvelope & {
  type: typeof REALTIME_EVENTS.QUAKE_FELT;
  reportId: string;
  report: FeltReportSnapshot;
};

export type QuakeDamageEvent = RealtimeEnvelope & {
  type: typeof REALTIME_EVENTS.QUAKE_DAMAGE;
  reportId: string;
  report: DamageReportSnapshot;
};

export type RealtimeEvent =
  | NewIncidentEvent
  | IncidentUpdateEvent
  | ResponderAssignedEvent
  | AnnouncementPostedEvent
  | FloodNewEvent
  | FloodUpdateEvent
  | FloodConfirmedEvent
  | QuakeNewEvent
  | QuakeAlertEvent
  | QuakeFeltEvent
  | QuakeDamageEvent;

export type FloodRealtimeEvent = FloodNewEvent | FloodUpdateEvent | FloodConfirmedEvent;
export type QuakeRealtimeEvent =
  | QuakeNewEvent
  | QuakeAlertEvent
  | QuakeFeltEvent
  | QuakeDamageEvent;

export type IncidentRealtimeEvent =
  | NewIncidentEvent
  | IncidentUpdateEvent
  | ResponderAssignedEvent;

export type PostgresChangePayload = {
  table: string;
  eventType: string;
  new: Record<string, unknown>;
  old: Record<string, unknown>;
};
