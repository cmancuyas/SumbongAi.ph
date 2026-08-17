import { CALAMBA_FALLBACK, SOS_STATUS_META } from "@/lib/sos/constants";
import type {
  CreateSosInput,
  SosActor,
  SosIncident,
  SosIncidentDetail,
  SosNotification,
  SosStatus,
  SosStatusEvent,
} from "@/lib/sos/types";

type MemoryStore = {
  incidents: Map<string, SosIncident>;
  events: Map<string, SosStatusEvent[]>;
  notifications: Map<string, SosNotification[]>;
};

const globalForSos = globalThis as typeof globalThis & {
  __sumbongSos?: MemoryStore;
};

function store(): MemoryStore {
  if (!globalForSos.__sumbongSos) {
    globalForSos.__sumbongSos = {
      incidents: new Map(),
      events: new Map(),
      notifications: new Map(),
    };
  }
  return globalForSos.__sumbongSos;
}

const DEMO_RESPONDERS = [
  { id: "demo-responder-1", name: "BFP Calamba" },
  { id: "demo-responder-2", name: "PNP Mobile" },
  { id: "demo-responder-3", name: "CDRRMO Watch" },
  { id: "demo-responder-4", name: "EMS Unit 2" },
];

export const DEMO_ACTOR: SosActor = {
  id: "demo-citizen",
  role: "citizen",
  name: "Demo Citizen",
};

function nowIso() {
  return new Date().toISOString();
}

export function memoryCreateIncident(input: CreateSosInput, actor: SosActor): SosIncidentDetail {
  const created = nowIso();
  const incident: SosIncident = {
    id: crypto.randomUUID(),
    reporter_id: actor.id,
    type: input.type,
    status: "reported",
    lat: input.lat,
    lng: input.lng,
    accuracy_m: input.accuracy_m ?? null,
    location_label: input.location_label ?? CALAMBA_FALLBACK.label,
    notes: input.notes ?? null,
    assigned_responder_id: null,
    notified_count: DEMO_RESPONDERS.length,
    created_at: created,
    updated_at: created,
  };

  const reported: SosStatusEvent = {
    id: crypto.randomUUID(),
    incident_id: incident.id,
    status: "reported",
    detail: "SOS received. Command dispatch opened the incident.",
    actor_id: actor.id,
    created_at: created,
  };

  const notifications = DEMO_RESPONDERS.map((responder) => ({
    id: crypto.randomUUID(),
    incident_id: incident.id,
    recipient_id: responder.id,
    title: `SOS · ${input.type}`,
    body: `New emergency at ${incident.location_label}. Open live status.`,
    read_at: null,
    created_at: created,
  }));

  store().incidents.set(incident.id, incident);
  store().events.set(incident.id, [reported]);
  store().notifications.set(incident.id, notifications);

  return { ...incident, events: [reported], notifications };
}

export function memoryGetIncident(id: string): SosIncidentDetail | null {
  const incident = store().incidents.get(id);
  if (!incident) return null;
  return {
    ...incident,
    events: store().events.get(id) ?? [],
    notifications: store().notifications.get(id) ?? [],
  };
}

export function memoryListIncidents(actor: SosActor): SosIncident[] {
  const rows = [...store().incidents.values()].sort(
    (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
  );
  if (actor.role === "citizen") {
    return rows.filter((row) => row.reporter_id === actor.id);
  }
  return rows;
}

export function memoryUpdateStatus(
  id: string,
  status: SosStatus,
  actor: SosActor,
): SosIncidentDetail | null {
  const incident = store().incidents.get(id);
  if (!incident) return null;

  const updated: SosIncident = {
    ...incident,
    status,
    assigned_responder_id:
      status === "assigned" ? actor.id : incident.assigned_responder_id,
    updated_at: nowIso(),
  };
  store().incidents.set(id, updated);

  const event: SosStatusEvent = {
    id: crypto.randomUUID(),
    incident_id: id,
    status,
    detail: `Status updated to ${SOS_STATUS_META[status].label}.`,
    actor_id: actor.id,
    created_at: nowIso(),
  };
  store().events.set(id, [...(store().events.get(id) ?? []), event]);

  return memoryGetIncident(id);
}

export function memoryNotify(id: string): SosIncidentDetail | null {
  const detail = memoryGetIncident(id);
  if (!detail) return null;
  return detail;
}

export function memoryListAllIncidents(): SosIncident[] {
  return [...store().incidents.values()].sort(
    (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
  );
}

export function memoryStampTimeline(
  id: string,
  times: {
    created_at: string;
    assigned_at?: string;
    en_route_at?: string;
    resolved_at?: string;
  },
) {
  const incident = store().incidents.get(id);
  if (!incident) return;

  let status: SosStatus = "reported";
  let assigned = incident.assigned_responder_id;
  if (times.resolved_at) status = "resolved";
  else if (times.en_route_at) status = "en_route";
  else if (times.assigned_at) status = "assigned";

  if (times.assigned_at) {
    assigned = assigned ?? "demo-responder-1";
  }

  const updatedAt =
    times.resolved_at ?? times.en_route_at ?? times.assigned_at ?? times.created_at;

  store().incidents.set(id, {
    ...incident,
    status,
    assigned_responder_id: assigned,
    created_at: times.created_at,
    updated_at: updatedAt,
  });

  const events: SosStatusEvent[] = [
    {
      id: crypto.randomUUID(),
      incident_id: id,
      status: "reported",
      detail: "SOS received. Command dispatch opened the incident.",
      actor_id: incident.reporter_id,
      created_at: times.created_at,
    },
  ];

  if (times.assigned_at) {
    events.push({
      id: crypto.randomUUID(),
      incident_id: id,
      status: "assigned",
      detail: "Status updated to Assigned.",
      actor_id: assigned,
      created_at: times.assigned_at,
    });
  }
  if (times.en_route_at) {
    events.push({
      id: crypto.randomUUID(),
      incident_id: id,
      status: "en_route",
      detail: "Status updated to Responder En Route.",
      actor_id: assigned,
      created_at: times.en_route_at,
    });
  }
  if (times.resolved_at) {
    events.push({
      id: crypto.randomUUID(),
      incident_id: id,
      status: "resolved",
      detail: "Status updated to Resolved.",
      actor_id: assigned,
      created_at: times.resolved_at,
    });
  }

  store().events.set(id, events);
}
