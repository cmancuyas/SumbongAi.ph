import type { Announcement, EmergencyReport, ReportStatus } from "@/lib/feed-types";
import { FLOOD_LEVEL_META, FLOOD_STATUS_META } from "@/lib/flood/constants";
import { ALERT_META, FELT_INTENSITY_META } from "@/lib/quake/constants";
import { PIN_COLORS } from "@/lib/maps/style";
import type { CommunityPin, MapCategory } from "@/lib/maps/types";
import { REALTIME_EVENTS } from "@/lib/realtime/events";
import type {
  AnnouncementSnapshot,
  FloodReportSnapshot,
  RealtimeEvent,
  SosIncidentSnapshot,
} from "@/lib/realtime/types";
import { SOS_TYPE_META } from "@/lib/sos/constants";
import type { SosStatus, SosType } from "@/lib/sos/types";
import type { AppNotification, Incident, IncidentStatus, IncidentType } from "@/lib/types";

export function sosTypeToIncidentType(type: SosType): IncidentType {
  if (type === "fire") return "fire";
  if (type === "flood") return "flood";
  if (type === "accident") return "accident";
  return "crime";
}

export function sosTypeToMapCategory(type: SosType, status: SosStatus): MapCategory {
  if (status === "resolved") return "resolved";
  if (type === "fire") return "fire";
  if (type === "ambulance") return "medical";
  if (type === "flood") return "flood";
  return "accident";
}

function severityFor(type: SosType) {
  return type === "fire" || type === "ambulance" || type === "flood"
    ? "critical"
    : "moderate";
}

function feedStatus(status: SosStatus): IncidentStatus {
  if (status === "reported") return "reported";
  if (status === "on_scene") return "on-scene";
  if (status === "resolved") return "dispatched";
  return "dispatched";
}

function reportStatus(status: SosStatus): ReportStatus {
  if (status === "reported") return "pending";
  if (status === "assigned") return "verified";
  return "dispatched";
}

export function incidentToCommunityPin(incident: SosIncidentSnapshot): CommunityPin {
  return {
    id: `live-${incident.id}`,
    category: sosTypeToMapCategory(incident.type, incident.status),
    title: incident.notes || `${SOS_TYPE_META[incident.type].label} emergency`,
    address: incident.location_label || "Calamba City",
    lat: incident.lat,
    lng: incident.lng,
    reportedAt: incident.created_at ?? incident.updated_at ?? new Date().toISOString(),
    severity: severityFor(incident.type),
    incidentId: incident.id,
  };
}

export function incidentToEmergencyReport(incident: SosIncidentSnapshot): EmergencyReport {
  return {
    id: incident.id,
    incidentId: incident.id,
    type: sosTypeToIncidentType(incident.type),
    title: incident.notes || `${SOS_TYPE_META[incident.type].label} emergency`,
    address: incident.location_label || "Calamba City",
    reporter: "Live SOS",
    reportedAt: incident.created_at ?? incident.updated_at ?? new Date().toISOString(),
    status: reportStatus(incident.status),
    distanceKm: 0.4,
    summary: incident.notes || "Live emergency filed from SOS.",
  };
}

export function incidentToFeedIncident(incident: SosIncidentSnapshot): Incident {
  return {
    id: incident.id,
    type: sosTypeToIncidentType(incident.type),
    title: incident.notes || `${SOS_TYPE_META[incident.type].label} emergency`,
    address: incident.location_label || "Calamba City",
    city: "Calamba City",
    distanceKm: 0.4,
    reportedAt: incident.created_at ?? incident.updated_at ?? new Date().toISOString(),
    severity: severityFor(incident.type),
    status: feedStatus(incident.status),
    description: incident.notes || "Live SOS pin from Calamba dispatch.",
    coordinates: { lat: incident.lat, lng: incident.lng },
    mapPosition: { x: 50, y: 50 },
    photos: [],
    confirmations: { yes: 0, no: 0 },
    timeline: [],
  };
}

export function floodReportToCommunityPin(report: FloodReportSnapshot): CommunityPin {
  const resolved = report.status === "resolved";
  return {
    id: `flood-${report.id}`,
    category: resolved ? "resolved" : "flood",
    title: `${FLOOD_LEVEL_META[report.level].label} flood`,
    address: report.location_label || "Calamba City",
    lat: report.lat,
    lng: report.lng,
    reportedAt: report.created_at ?? report.updated_at ?? new Date().toISOString(),
    severity: report.level === "dangerous" || report.level === "waist_deep" ? "critical" : "moderate",
    incidentId: report.id,
    href: `/flood/${report.id}`,
    color: resolved ? PIN_COLORS.resolved : FLOOD_LEVEL_META[report.level].color,
  };
}

export function announcementToFeed(row: AnnouncementSnapshot): Announcement {
  return {
    id: row.id,
    source: row.source,
    title: row.title,
    body: row.body,
    postedAt: row.published_at ?? row.created_at ?? new Date().toISOString(),
    priority: row.priority,
  };
}

export function eventToNotification(event: RealtimeEvent): AppNotification | null {
  if (event.type === REALTIME_EVENTS.ANNOUNCEMENT_POSTED) {
    return {
      id: event.id,
      type: "system",
      title: event.announcement.title,
      snippet: event.announcement.body,
      time: "Just now",
      severity: event.announcement.priority === "urgent" ? "critical" : "info",
      unread: true,
    };
  }

  if (
    event.type === REALTIME_EVENTS.FLOOD_NEW ||
    event.type === REALTIME_EVENTS.FLOOD_UPDATE ||
    event.type === REALTIME_EVENTS.FLOOD_CONFIRMED
  ) {
    const level = FLOOD_LEVEL_META[event.report.level]?.label ?? "Flood";
    const href = `/flood/${event.reportId}`;
    if (event.type === REALTIME_EVENTS.FLOOD_NEW) {
      return {
        id: event.id,
        type: "flood",
        title: `${level} flood reported`,
        snippet: event.report.location_label || "A new flood pin was added.",
        time: "Just now",
        severity:
          event.report.level === "dangerous" || event.report.level === "waist_deep"
            ? "critical"
            : "moderate",
        unread: true,
        incidentId: event.reportId,
        href,
      };
    }
    if (event.type === REALTIME_EVENTS.FLOOD_CONFIRMED) {
      return {
        id: event.id,
        type: "flood",
        title: "Flood confirmed",
        snippet: `${event.confirmationCount || event.report.confirmation_count} neighbors confirmed this water report.`,
        time: "Just now",
        severity: "moderate",
        unread: true,
        incidentId: event.reportId,
        href,
      };
    }
    return {
      id: event.id,
      type: "flood",
      title: "Flood status update",
      snippet: FLOOD_STATUS_META[event.status].detail,
      time: "Just now",
      severity: event.status === "resolved" ? "info" : "moderate",
      unread: true,
      incidentId: event.reportId,
      href,
    };
  }

  if (
    event.type === REALTIME_EVENTS.QUAKE_NEW ||
    event.type === REALTIME_EVENTS.QUAKE_ALERT ||
    event.type === REALTIME_EVENTS.QUAKE_FELT ||
    event.type === REALTIME_EVENTS.QUAKE_DAMAGE
  ) {
    if (event.type === REALTIME_EVENTS.QUAKE_FELT) {
      return {
        id: event.id,
        type: "system",
        title: `${FELT_INTENSITY_META[event.report.intensity].label} shaking reported`,
        snippet: event.report.location_label || "A neighbor felt the earthquake.",
        time: "Just now",
        severity: event.report.intensity === "violent" || event.report.intensity === "strong" ? "critical" : "moderate",
        unread: true,
        href: "/quake",
      };
    }
    if (event.type === REALTIME_EVENTS.QUAKE_DAMAGE) {
      return {
        id: event.id,
        type: "system",
        title: "Earthquake damage reported",
        snippet: event.report.location_label || "A damage report was filed.",
        time: "Just now",
        severity: "critical",
        unread: true,
        href: "/quake",
      };
    }
    const quake = event.earthquake;
    return {
      id: event.id,
      type: "system",
      title:
        event.type === REALTIME_EVENTS.QUAKE_ALERT
          ? `${ALERT_META[quake.alert_level].label} · M${quake.magnitude.toFixed(1)}`
          : `M${quake.magnitude.toFixed(1)} earthquake`,
      snippet: quake.location_label,
      time: "Just now",
      severity: quake.alert_level === "warning" || quake.alert_level === "advisory" ? "critical" : "moderate",
      unread: true,
      incidentId: event.earthquakeId,
      href: `/quake/${event.earthquakeId}`,
    };
  }

  const label = SOS_TYPE_META[event.incident.type]?.label ?? "Emergency";
  const href = `/sos/${event.incidentId}`;

  if (event.type === REALTIME_EVENTS.NEW_INCIDENT) {
    return {
      id: event.id,
      type: sosTypeToIncidentType(event.incident.type),
      title: `New ${label} SOS`,
      snippet: event.incident.location_label || "A new emergency was filed.",
      time: "Just now",
      severity: severityFor(event.incident.type),
      unread: true,
      incidentId: event.incidentId,
      href,
    };
  }

  if (event.type === REALTIME_EVENTS.RESPONDER_ASSIGNED) {
    return {
      id: event.id,
      type: sosTypeToIncidentType(event.incident.type),
      title: `${label} responder assigned`,
      snippet: "A unit accepted the case and is preparing to move.",
      time: "Just now",
      severity: "moderate",
      unread: true,
      incidentId: event.incidentId,
      href,
    };
  }

  return {
    id: event.id,
    type: sosTypeToIncidentType(event.incident.type),
    title: `${label} update`,
    snippet: `Status is now ${event.status.replace("_", " ")}.`,
    time: "Just now",
    severity: event.status === "resolved" ? "info" : severityFor(event.incident.type),
    unread: true,
    incidentId: event.incidentId,
    href,
  };
}
