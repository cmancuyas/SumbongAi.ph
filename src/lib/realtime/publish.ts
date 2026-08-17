import type { AdminAnnouncement } from "@/lib/admin/types";
import type { FloodReport } from "@/lib/flood/types";
import type {
  Earthquake,
  EarthquakeDamageReport,
  EarthquakeReport,
} from "@/lib/quake/types";
import {
  announcementPostedEvent,
  floodConfirmedEvent,
  floodNewEvent,
  floodUpdateEvent,
  incidentUpdateEvents,
  newIncidentEvent,
  quakeAlertEvent,
  quakeDamageEvent,
  quakeFeltEvent,
  quakeNewEvent,
} from "@/lib/realtime/map-payload";
import { appendRealtimeEvent } from "@/lib/realtime/store";
import type { RealtimeEvent, RealtimeSource } from "@/lib/realtime/types";
import type { SosIncident } from "@/lib/sos/types";
import { isSupabaseConfigured } from "@/lib/supabase/env";

function source(): RealtimeSource {
  return isSupabaseConfigured() ? "supabase" : "memory";
}

export function publishRealtimeEvent(event: RealtimeEvent) {
  appendRealtimeEvent(event);
}

export function publishNewIncident(incident: SosIncident) {
  publishRealtimeEvent(newIncidentEvent(incident, source()));
}

export function publishIncidentUpdate(
  incident: SosIncident,
  previous?: SosIncident | null,
) {
  for (const event of incidentUpdateEvents(incident, previous, source())) {
    publishRealtimeEvent(event);
  }
}

export function publishAnnouncementPosted(announcement: AdminAnnouncement) {
  const event = announcementPostedEvent(announcement, source());
  if (event) publishRealtimeEvent(event);
}

export function publishFloodNew(report: FloodReport) {
  publishRealtimeEvent(floodNewEvent(report, source()));
}

export function publishFloodUpdate(report: FloodReport, previous?: FloodReport | null) {
  publishRealtimeEvent(floodUpdateEvent(report, source()));
  if (
    previous &&
    previous.confirmation_count !== report.confirmation_count
  ) {
    publishRealtimeEvent(floodConfirmedEvent(report, source()));
  }
}

export function publishFloodConfirmed(report: FloodReport) {
  publishRealtimeEvent(floodConfirmedEvent(report, source()));
}

export function publishQuakeNew(quake: Earthquake) {
  publishRealtimeEvent(quakeNewEvent(quake, source()));
}

export function publishQuakeAlert(quake: Earthquake) {
  publishRealtimeEvent(quakeAlertEvent(quake, source()));
}

export function publishQuakeFelt(report: EarthquakeReport) {
  publishRealtimeEvent(quakeFeltEvent(report, source()));
}

export function publishQuakeDamage(report: EarthquakeDamageReport) {
  publishRealtimeEvent(quakeDamageEvent(report, source()));
}
