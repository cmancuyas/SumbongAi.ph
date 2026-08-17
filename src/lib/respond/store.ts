import { severityForType } from "@/lib/respond/constants";
import type { ReporterInfo, ResponderIncident, SosResponse } from "@/lib/respond/types";
import {
  memoryCreateIncident,
  memoryGetIncident,
  memoryListIncidents,
  memoryUpdateStatus,
} from "@/lib/sos/store";
import type { SosActor, SosIncidentDetail, SosType } from "@/lib/sos/types";

type RespondStore = {
  responses: Map<string, SosResponse[]>;
  seeded: boolean;
};

const globalForRespond = globalThis as typeof globalThis & {
  __sumbongRespond?: RespondStore;
};

function store(): RespondStore {
  if (!globalForRespond.__sumbongRespond) {
    globalForRespond.__sumbongRespond = {
      responses: new Map(),
      seeded: false,
    };
  }
  return globalForRespond.__sumbongRespond;
}

export const DEMO_RESPONDER: SosActor = {
  id: "demo-responder-1",
  role: "responder",
  name: "BFP Calamba",
};

export const DEMO_REPORTERS: Record<string, ReporterInfo> = {
  "reporter-maria": {
    id: "reporter-maria",
    name: "Maria Santos",
    mobile: "+63 917 555 0101",
  },
  "reporter-ren": {
    id: "reporter-ren",
    name: "Kuya Ren",
    mobile: "+63 918 222 4411",
  },
  "reporter-liza": {
    id: "reporter-liza",
    name: "Ate Liza",
    mobile: "+63 919 880 2200",
  },
  "reporter-jun": {
    id: "reporter-jun",
    name: "Jun Dela Cruz",
    mobile: "+63 916 104 7788",
  },
};

const SEED: {
  reporter: SosActor;
  type: SosType;
  lat: number;
  lng: number;
  location_label: string;
  notes: string;
}[] = [
  {
    reporter: { id: "reporter-maria", role: "citizen", name: "Maria Santos" },
    type: "fire",
    lat: 14.2118,
    lng: 121.1659,
    location_label: "Rizal Ave, Brgy. 1, Calamba",
    notes: "Residential fire. Occupants evacuated.",
  },
  {
    reporter: { id: "reporter-ren", role: "citizen", name: "Kuya Ren" },
    type: "flood",
    lat: 14.2096,
    lng: 121.1668,
    location_label: "Crossing, National Hwy",
    notes: "Knee-deep water. Vehicles stranded.",
  },
  {
    reporter: { id: "reporter-liza", role: "citizen", name: "Ate Liza" },
    type: "ambulance",
    lat: 14.2135,
    lng: 121.165,
    location_label: "Near Calamba Medical Center",
    notes: "Chest pain. Patient conscious.",
  },
  {
    reporter: { id: "reporter-jun", role: "citizen", name: "Jun Dela Cruz" },
    type: "accident",
    lat: 14.2042,
    lng: 121.1511,
    location_label: "SLEX northbound, Canlubang exit",
    notes: "Two-vehicle collision. One lane blocked.",
  },
];

export function seedResponderQueue() {
  if (store().seeded) return;
  store().seeded = true;
  for (const item of SEED) {
    memoryCreateIncident(item, item.reporter);
  }
}

export function reporterFor(id: string): ReporterInfo {
  return (
    DEMO_REPORTERS[id] ?? {
      id,
      name: "Citizen reporter",
      mobile: null,
    }
  );
}

export function memoryListResponses(incidentId: string) {
  return store().responses.get(incidentId) ?? [];
}

export function memoryUpsertResponse(
  incidentId: string,
  responderId: string,
  action: SosResponse["action"],
) {
  const current = memoryListResponses(incidentId).filter(
    (row) => row.responder_id !== responderId,
  );
  const next: SosResponse = {
    id: crypto.randomUUID(),
    incident_id: incidentId,
    responder_id: responderId,
    action,
    created_at: new Date().toISOString(),
  };
  store().responses.set(incidentId, [...current, next]);
  return next;
}

export function toResponderIncident(
  incident: SosIncidentDetail,
  actorId: string,
  reporter?: ReporterInfo,
): ResponderIncident {
  const mine = memoryListResponses(incident.id).find(
    (row) => row.responder_id === actorId,
  );
  return {
    id: incident.id,
    type: incident.type,
    severity: severityForType(incident.type),
    title: incident.notes || `${incident.type} emergency`,
    location: incident.location_label || "Calamba City",
    lat: incident.lat,
    lng: incident.lng,
    timestamp: incident.created_at,
    status: incident.status,
    assigned_responder_id: incident.assigned_responder_id,
    reporter: reporter ?? reporterFor(incident.reporter_id),
    myAction: mine?.action ?? null,
  };
}

export function memoryListActiveForResponder(actor: SosActor): ResponderIncident[] {
  seedResponderQueue();
  return memoryListIncidents(actor)
    .filter((incident) => incident.status !== "resolved")
    .map((incident) => {
      const detail = memoryGetIncident(incident.id);
      if (!detail) return null;
      return toResponderIncident(detail, actor.id);
    })
    .filter((row): row is ResponderIncident => Boolean(row))
    .filter((row) => row.myAction !== "rejected");
}

export function memoryAccept(id: string, actor: SosActor) {
  memoryUpsertResponse(id, actor.id, "accepted");
  return memoryUpdateStatus(id, "assigned", actor);
}

export function memoryReject(id: string, actor: SosActor) {
  memoryUpsertResponse(id, actor.id, "rejected");
  return memoryGetIncident(id);
}

export function memoryResolve(id: string, actor: SosActor) {
  memoryUpsertResponse(id, actor.id, "accepted");
  return memoryUpdateStatus(id, "resolved", actor);
}

export function memoryNavigate(id: string, actor: SosActor) {
  const current = memoryGetIncident(id);
  if (!current) return null;
  const accepted = memoryListResponses(id).some(
    (row) => row.responder_id === actor.id && row.action === "accepted",
  );
  if (
    (accepted || current.assigned_responder_id === actor.id) &&
    (current.status === "reported" || current.status === "assigned")
  ) {
    return memoryUpdateStatus(id, "en_route", actor);
  }
  return current;
}
