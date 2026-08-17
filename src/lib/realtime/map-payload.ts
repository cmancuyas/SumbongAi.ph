import type { AdminAnnouncement } from "@/lib/admin/types";
import { FLOOD_LEVELS, FLOOD_STATUSES } from "@/lib/flood/types";
import type { FloodLevel, FloodReport, FloodReportStatus } from "@/lib/flood/types";
import {
  DAMAGE_LEVELS,
  EARTHQUAKE_ALERT_LEVELS,
  EARTHQUAKE_SOURCES,
  FELT_INTENSITIES,
} from "@/lib/quake/types";
import type {
  DamageLevel,
  Earthquake,
  EarthquakeAlertLevel,
  EarthquakeDamageReport,
  EarthquakeReport,
  EarthquakeSource,
  FeltIntensity,
} from "@/lib/quake/types";
import { REALTIME_EVENTS } from "@/lib/realtime/events";
import type {
  AnnouncementSnapshot,
  DamageReportSnapshot,
  EarthquakeSnapshot,
  FeltReportSnapshot,
  FloodReportSnapshot,
  PostgresChangePayload,
  RealtimeEvent,
  RealtimeSource,
  SosIncidentSnapshot,
} from "@/lib/realtime/types";
import { SOS_STATUSES, SOS_TYPES, type SosIncident, type SosStatus } from "@/lib/sos/types";

function nowIso() {
  return new Date().toISOString();
}

function envelope(source: RealtimeSource) {
  return {
    id: crypto.randomUUID(),
    at: nowIso(),
    source,
  };
}

function asString(value: unknown) {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function asNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asSosType(value: unknown) {
  return typeof value === "string" && SOS_TYPES.includes(value as (typeof SOS_TYPES)[number])
    ? (value as SosIncidentSnapshot["type"])
    : null;
}

function asSosStatus(value: unknown): SosStatus | null {
  return typeof value === "string" && SOS_STATUSES.includes(value as SosStatus)
    ? (value as SosStatus)
    : null;
}

export function snapshotFromIncident(incident: SosIncident): SosIncidentSnapshot {
  return {
    id: incident.id,
    type: incident.type,
    status: incident.status,
    lat: incident.lat,
    lng: incident.lng,
    location_label: incident.location_label,
    notes: incident.notes,
    assigned_responder_id: incident.assigned_responder_id,
    reporter_id: incident.reporter_id,
    created_at: incident.created_at,
    updated_at: incident.updated_at,
  };
}

export function snapshotFromAnnouncement(row: AdminAnnouncement): AnnouncementSnapshot {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    source: row.source,
    priority: row.priority,
    status: row.status,
    published_at: row.published_at,
    created_at: row.created_at,
  };
}

export function snapshotFromRow(row: Record<string, unknown>): SosIncidentSnapshot | null {
  const id = asString(row.id);
  const type = asSosType(row.type);
  const status = asSosStatus(row.status);
  const lat = asNumber(row.lat);
  const lng = asNumber(row.lng);
  if (!id || !type || !status || lat === null || lng === null) return null;

  return {
    id,
    type,
    status,
    lat,
    lng,
    location_label: asString(row.location_label),
    notes: asString(row.notes),
    assigned_responder_id: asString(row.assigned_responder_id),
    reporter_id: asString(row.reporter_id) ?? undefined,
    created_at: asString(row.created_at) ?? undefined,
    updated_at: asString(row.updated_at) ?? undefined,
  };
}

function announcementFromRow(row: Record<string, unknown>): AnnouncementSnapshot | null {
  const id = asString(row.id);
  const title = asString(row.title);
  const body = asString(row.body);
  if (!id || !title || !body) return null;

  return {
    id,
    title,
    body,
    source: asString(row.source) ?? "Barangay Hall",
    priority: row.priority === "urgent" ? "urgent" : "normal",
    status: row.status === "published" ? "published" : "draft",
    published_at: asString(row.published_at),
    created_at: asString(row.created_at) ?? undefined,
  };
}

function wasAssigned(previous: Record<string, unknown>, next: SosIncidentSnapshot) {
  if (!next.assigned_responder_id) return false;
  const before = asString(previous.assigned_responder_id);
  if (before && before === next.assigned_responder_id) {
    return asSosStatus(previous.status) !== "assigned" && next.status === "assigned";
  }
  return !before;
}

export function eventsFromPostgresChange(
  payload: PostgresChangePayload,
  source: RealtimeSource = "supabase",
): RealtimeEvent[] {
  const events: RealtimeEvent[] = [];
  const nextRow = payload.new ?? {};
  const prevRow = payload.old ?? {};

  if (payload.table === "sos_incidents") {
    const incident = snapshotFromRow(nextRow);
    if (!incident) return events;

    if (payload.eventType === "INSERT") {
      events.push({
        ...envelope(source),
        type: REALTIME_EVENTS.NEW_INCIDENT,
        incidentId: incident.id,
        incident,
      });
      return events;
    }

    if (payload.eventType === "UPDATE") {
      events.push({
        ...envelope(source),
        type: REALTIME_EVENTS.INCIDENT_UPDATE,
        incidentId: incident.id,
        status: incident.status,
        incident,
      });
      if (wasAssigned(prevRow, incident) && incident.assigned_responder_id) {
        events.push({
          ...envelope(source),
          type: REALTIME_EVENTS.RESPONDER_ASSIGNED,
          incidentId: incident.id,
          assignedResponderId: incident.assigned_responder_id,
          incident,
        });
      }
    }
    return events;
  }

  if (payload.table === "sos_status_events" && payload.eventType === "INSERT") {
    const incidentId = asString(nextRow.incident_id);
    const status = asSosStatus(nextRow.status);
    if (!incidentId || !status) return events;
    events.push({
      ...envelope(source),
      type: REALTIME_EVENTS.INCIDENT_UPDATE,
      incidentId,
      status,
      incident: {
        id: incidentId,
        type: "other",
        status,
        lat: 0,
        lng: 0,
        location_label: null,
        notes: asString(nextRow.detail),
        assigned_responder_id: null,
      },
    });
    return events;
  }

  if (payload.table === "sos_responses" && asString(nextRow.action) === "accepted") {
    const incidentId = asString(nextRow.incident_id);
    const assignedResponderId = asString(nextRow.responder_id);
    if (!incidentId || !assignedResponderId) return events;
    events.push({
      ...envelope(source),
      type: REALTIME_EVENTS.RESPONDER_ASSIGNED,
      incidentId,
      assignedResponderId,
      incident: {
        id: incidentId,
        type: "other",
        status: "assigned",
        lat: 0,
        lng: 0,
        location_label: null,
        notes: null,
        assigned_responder_id: assignedResponderId,
      },
    });
    return events;
  }

  if (payload.table === "announcements") {
    const announcement = announcementFromRow(nextRow);
    if (!announcement || announcement.status !== "published") return events;
    const wasPublished = asString(prevRow.status) === "published";
    if (payload.eventType === "INSERT" || !wasPublished) {
      events.push({
        ...envelope(source),
        type: REALTIME_EVENTS.ANNOUNCEMENT_POSTED,
        announcementId: announcement.id,
        announcement,
      });
    }
    return events;
  }

  if (payload.table === "flood_reports") {
    const report = floodSnapshotFromRow(nextRow);
    if (!report) return events;

    if (payload.eventType === "INSERT") {
      events.push({
        ...envelope(source),
        type: REALTIME_EVENTS.FLOOD_NEW,
        reportId: report.id,
        report,
      });
      return events;
    }

    if (payload.eventType === "UPDATE") {
      events.push({
        ...envelope(source),
        type: REALTIME_EVENTS.FLOOD_UPDATE,
        reportId: report.id,
        status: report.status,
        report,
      });
      const prevCount = asNumber(prevRow.confirmation_count);
      if (prevCount !== null && prevCount !== report.confirmation_count) {
        events.push({
          ...envelope(source),
          type: REALTIME_EVENTS.FLOOD_CONFIRMED,
          reportId: report.id,
          confirmationCount: report.confirmation_count,
          report,
        });
      }
    }
    return events;
  }

  if (payload.table === "flood_confirmations" && payload.eventType === "INSERT") {
    const reportId = asString(nextRow.report_id);
    if (!reportId) return events;
    events.push({
      ...envelope(source),
      type: REALTIME_EVENTS.FLOOD_CONFIRMED,
      reportId,
      confirmationCount: 0,
      report: {
        id: reportId,
        reporter_id: "",
        level: "passable",
        status: "active",
        description: "",
        lat: 0,
        lng: 0,
        location_label: null,
        confirmation_count: 0,
        photo_count: 0,
      },
    });
    return events;
  }

  if (payload.table === "flood_photos" && payload.eventType === "INSERT") {
    const reportId = asString(nextRow.report_id);
    if (!reportId) return events;
    events.push({
      ...envelope(source),
      type: REALTIME_EVENTS.FLOOD_UPDATE,
      reportId,
      status: "active",
      report: {
        id: reportId,
        reporter_id: "",
        level: "passable",
        status: "active",
        description: "",
        lat: 0,
        lng: 0,
        location_label: null,
        confirmation_count: 0,
        photo_count: 0,
      },
    });
    return events;
  }

  if (payload.table === "earthquakes" && payload.eventType === "INSERT") {
    const earthquake = earthquakeSnapshotFromRow(nextRow);
    if (!earthquake) return events;
    events.push({
      ...envelope(source),
      type: REALTIME_EVENTS.QUAKE_NEW,
      earthquakeId: earthquake.id,
      earthquake,
    });
    if (earthquake.alert_level !== "info") {
      events.push({
        ...envelope(source),
        type: REALTIME_EVENTS.QUAKE_ALERT,
        earthquakeId: earthquake.id,
        earthquake,
      });
    }
    return events;
  }

  if (payload.table === "earthquake_reports" && payload.eventType === "INSERT") {
    const report = feltSnapshotFromRow(nextRow);
    if (!report) return events;
    events.push({
      ...envelope(source),
      type: REALTIME_EVENTS.QUAKE_FELT,
      reportId: report.id,
      report,
    });
    return events;
  }

  if (payload.table === "earthquake_damage_reports" && payload.eventType === "INSERT") {
    const report = damageSnapshotFromRow(nextRow);
    if (!report) return events;
    events.push({
      ...envelope(source),
      type: REALTIME_EVENTS.QUAKE_DAMAGE,
      reportId: report.id,
      report,
    });
  }

  return events;
}

export function newIncidentEvent(
  incident: SosIncident,
  source: RealtimeSource = "memory",
): RealtimeEvent {
  const snapshot = snapshotFromIncident(incident);
  return {
    ...envelope(source),
    type: REALTIME_EVENTS.NEW_INCIDENT,
    incidentId: snapshot.id,
    incident: snapshot,
  };
}

export function incidentUpdateEvents(
  incident: SosIncident,
  previous?: SosIncident | null,
  source: RealtimeSource = "memory",
): RealtimeEvent[] {
  const snapshot = snapshotFromIncident(incident);
  const events: RealtimeEvent[] = [
    {
      ...envelope(source),
      type: REALTIME_EVENTS.INCIDENT_UPDATE,
      incidentId: snapshot.id,
      status: snapshot.status,
      incident: snapshot,
    },
  ];

  const assignedNow = Boolean(snapshot.assigned_responder_id);
  const assignedBefore = Boolean(previous?.assigned_responder_id);
  const becameAssigned =
    assignedNow &&
    (!assignedBefore ||
      previous?.assigned_responder_id !== snapshot.assigned_responder_id ||
      (previous?.status !== "assigned" && snapshot.status === "assigned"));

  if (becameAssigned && snapshot.assigned_responder_id) {
    events.push({
      ...envelope(source),
      type: REALTIME_EVENTS.RESPONDER_ASSIGNED,
      incidentId: snapshot.id,
      assignedResponderId: snapshot.assigned_responder_id,
      incident: snapshot,
    });
  }

  return events;
}

function asFloodLevel(value: unknown): FloodLevel | null {
  return typeof value === "string" && FLOOD_LEVELS.includes(value as FloodLevel)
    ? (value as FloodLevel)
    : null;
}

function asFloodStatus(value: unknown): FloodReportStatus | null {
  return typeof value === "string" && FLOOD_STATUSES.includes(value as FloodReportStatus)
    ? (value as FloodReportStatus)
    : null;
}

export function snapshotFromFloodReport(report: FloodReport): FloodReportSnapshot {
  return {
    id: report.id,
    reporter_id: report.reporter_id,
    level: report.level,
    status: report.status,
    description: report.description,
    lat: report.lat,
    lng: report.lng,
    location_label: report.location_label,
    confirmation_count: report.confirmation_count,
    photo_count: report.photo_count,
    created_at: report.created_at,
    updated_at: report.updated_at,
  };
}

export function floodSnapshotFromRow(row: Record<string, unknown>): FloodReportSnapshot | null {
  const id = asString(row.id);
  const reporterId = asString(row.reporter_id);
  const level = asFloodLevel(row.level);
  const status = asFloodStatus(row.status);
  const lat = asNumber(row.lat);
  const lng = asNumber(row.lng);
  if (!id || !reporterId || !level || !status || lat === null || lng === null) return null;

  return {
    id,
    reporter_id: reporterId,
    level,
    status,
    description: asString(row.description) ?? "",
    lat,
    lng,
    location_label: asString(row.location_label),
    confirmation_count: asNumber(row.confirmation_count) ?? 0,
    photo_count: asNumber(row.photo_count) ?? 0,
    created_at: asString(row.created_at) ?? undefined,
    updated_at: asString(row.updated_at) ?? undefined,
  };
}

export function floodNewEvent(
  report: FloodReport,
  source: RealtimeSource = "memory",
): RealtimeEvent {
  const snapshot = snapshotFromFloodReport(report);
  return {
    ...envelope(source),
    type: REALTIME_EVENTS.FLOOD_NEW,
    reportId: snapshot.id,
    report: snapshot,
  };
}

export function floodUpdateEvent(
  report: FloodReport,
  source: RealtimeSource = "memory",
): RealtimeEvent {
  const snapshot = snapshotFromFloodReport(report);
  return {
    ...envelope(source),
    type: REALTIME_EVENTS.FLOOD_UPDATE,
    reportId: snapshot.id,
    status: snapshot.status,
    report: snapshot,
  };
}

export function floodConfirmedEvent(
  report: FloodReport,
  source: RealtimeSource = "memory",
): RealtimeEvent {
  const snapshot = snapshotFromFloodReport(report);
  return {
    ...envelope(source),
    type: REALTIME_EVENTS.FLOOD_CONFIRMED,
    reportId: snapshot.id,
    confirmationCount: snapshot.confirmation_count,
    report: snapshot,
  };
}

export function announcementPostedEvent(
  announcement: AdminAnnouncement,
  source: RealtimeSource = "memory",
): RealtimeEvent | null {
  if (announcement.status !== "published") return null;
  return {
    ...envelope(source),
    type: REALTIME_EVENTS.ANNOUNCEMENT_POSTED,
    announcementId: announcement.id,
    announcement: snapshotFromAnnouncement(announcement),
  };
}

function asQuakeSource(value: unknown): EarthquakeSource | null {
  return typeof value === "string" && EARTHQUAKE_SOURCES.includes(value as EarthquakeSource)
    ? (value as EarthquakeSource)
    : null;
}

function asAlert(value: unknown): EarthquakeAlertLevel | null {
  return typeof value === "string" &&
    EARTHQUAKE_ALERT_LEVELS.includes(value as EarthquakeAlertLevel)
    ? (value as EarthquakeAlertLevel)
    : null;
}

function asIntensity(value: unknown): FeltIntensity | null {
  return typeof value === "string" && FELT_INTENSITIES.includes(value as FeltIntensity)
    ? (value as FeltIntensity)
    : null;
}

function asDamage(value: unknown): DamageLevel | null {
  return typeof value === "string" && DAMAGE_LEVELS.includes(value as DamageLevel)
    ? (value as DamageLevel)
    : null;
}

export function snapshotFromEarthquake(quake: Earthquake): EarthquakeSnapshot {
  return {
    id: quake.id,
    source: quake.source,
    magnitude: quake.magnitude,
    depth_km: quake.depth_km,
    lat: quake.lat,
    lng: quake.lng,
    location_label: quake.location_label,
    occurred_at: quake.occurred_at,
    alert_level: quake.alert_level,
    felt_count: quake.felt_count,
    damage_count: quake.damage_count,
  };
}

export function earthquakeSnapshotFromRow(row: Record<string, unknown>): EarthquakeSnapshot | null {
  const id = asString(row.id);
  const source = asQuakeSource(row.source);
  const alertLevel = asAlert(row.alert_level);
  const lat = asNumber(row.lat);
  const lng = asNumber(row.lng);
  const magnitude = asNumber(row.magnitude);
  const occurredAt = asString(row.occurred_at);
  if (!id || !source || !alertLevel || lat === null || lng === null || magnitude === null || !occurredAt) {
    return null;
  }
  return {
    id,
    source,
    magnitude,
    depth_km: asNumber(row.depth_km),
    lat,
    lng,
    location_label: asString(row.location_label) ?? "Philippines",
    occurred_at: occurredAt,
    alert_level: alertLevel,
    felt_count: asNumber(row.felt_count) ?? 0,
    damage_count: asNumber(row.damage_count) ?? 0,
  };
}

export function feltSnapshotFromRow(row: Record<string, unknown>): FeltReportSnapshot | null {
  const id = asString(row.id);
  const intensity = asIntensity(row.intensity);
  const lat = asNumber(row.lat);
  const lng = asNumber(row.lng);
  if (!id || !intensity || lat === null || lng === null) return null;
  return {
    id,
    earthquake_id: asString(row.earthquake_id),
    intensity,
    lat,
    lng,
    location_label: asString(row.location_label),
    description: asString(row.description) ?? "",
    created_at: asString(row.created_at) ?? undefined,
  };
}

export function damageSnapshotFromRow(row: Record<string, unknown>): DamageReportSnapshot | null {
  const id = asString(row.id);
  const damage = asDamage(row.damage);
  const lat = asNumber(row.lat);
  const lng = asNumber(row.lng);
  if (!id || !damage || lat === null || lng === null) return null;
  return {
    id,
    earthquake_id: asString(row.earthquake_id),
    damage,
    lat,
    lng,
    location_label: asString(row.location_label),
    description: asString(row.description) ?? "",
    created_at: asString(row.created_at) ?? undefined,
  };
}

export function quakeNewEvent(quake: Earthquake, source: RealtimeSource = "memory"): RealtimeEvent {
  const snapshot = snapshotFromEarthquake(quake);
  return {
    ...envelope(source),
    type: REALTIME_EVENTS.QUAKE_NEW,
    earthquakeId: snapshot.id,
    earthquake: snapshot,
  };
}

export function quakeAlertEvent(quake: Earthquake, source: RealtimeSource = "memory"): RealtimeEvent {
  const snapshot = snapshotFromEarthquake(quake);
  return {
    ...envelope(source),
    type: REALTIME_EVENTS.QUAKE_ALERT,
    earthquakeId: snapshot.id,
    earthquake: snapshot,
  };
}

export function quakeFeltEvent(
  report: EarthquakeReport,
  source: RealtimeSource = "memory",
): RealtimeEvent {
  return {
    ...envelope(source),
    type: REALTIME_EVENTS.QUAKE_FELT,
    reportId: report.id,
    report: {
      id: report.id,
      earthquake_id: report.earthquake_id,
      intensity: report.intensity,
      lat: report.lat,
      lng: report.lng,
      location_label: report.location_label,
      description: report.description,
      created_at: report.created_at,
    },
  };
}

export function quakeDamageEvent(
  report: EarthquakeDamageReport,
  source: RealtimeSource = "memory",
): RealtimeEvent {
  return {
    ...envelope(source),
    type: REALTIME_EVENTS.QUAKE_DAMAGE,
    reportId: report.id,
    report: {
      id: report.id,
      earthquake_id: report.earthquake_id,
      damage: report.damage,
      lat: report.lat,
      lng: report.lng,
      location_label: report.location_label,
      description: report.description,
      created_at: report.created_at,
    },
  };
}
