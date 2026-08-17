import { manilaOffset } from "@/lib/admin/time";
import type {
  AdminAnnouncement,
  AdminBroadcast,
  AdminCitizen,
  AdminReport,
  BroadcastAudience,
} from "@/lib/admin/types";
import { DEMO_REPORTERS, seedResponderQueue } from "@/lib/respond/store";
import {
  memoryCreateIncident,
  memoryListAllIncidents,
  memoryStampTimeline,
} from "@/lib/sos/store";
import type { SosActor, SosType } from "@/lib/sos/types";

type AdminStore = {
  seeded: boolean;
  citizens: Map<string, AdminCitizen>;
  announcements: Map<string, AdminAnnouncement>;
  broadcasts: Map<string, AdminBroadcast>;
  reports: Map<string, AdminReport>;
};

const globalForAdmin = globalThis as typeof globalThis & {
  __sumbongAdmin?: AdminStore;
};

function store(): AdminStore {
  if (!globalForAdmin.__sumbongAdmin) {
    globalForAdmin.__sumbongAdmin = {
      seeded: false,
      citizens: new Map(),
      announcements: new Map(),
      broadcasts: new Map(),
      reports: new Map(),
    };
  }
  return globalForAdmin.__sumbongAdmin;
}

export const DEMO_ADMIN: SosActor & { role: "admin" } = {
  id: "demo-admin-1",
  role: "admin",
  name: "Kapitan Reyes",
};

function isoNow() {
  return new Date().toISOString();
}

function putCitizen(row: AdminCitizen) {
  store().citizens.set(row.id, row);
}

function putAnnouncement(row: AdminAnnouncement) {
  store().announcements.set(row.id, row);
}

function putBroadcast(row: AdminBroadcast) {
  store().broadcasts.set(row.id, row);
}

function putReport(row: AdminReport) {
  store().reports.set(row.id, row);
}

export function seedAdminPortal() {
  seedResponderQueue();
  if (store().seeded) return;
  store().seeded = true;

  const created = isoNow();

  const citizens: AdminCitizen[] = [
    {
      id: "reporter-maria",
      full_name: "Maria Santos",
      mobile_number: DEMO_REPORTERS["reporter-maria"].mobile,
      location: "Brgy. 1, Calamba",
      role: "citizen",
      responder_kind: null,
      account_status: "active",
      created_at: manilaOffset(-40, 8),
    },
    {
      id: "reporter-ren",
      full_name: "Kuya Ren",
      mobile_number: DEMO_REPORTERS["reporter-ren"].mobile,
      location: "Bucal, Calamba",
      role: "citizen",
      responder_kind: null,
      account_status: "active",
      created_at: manilaOffset(-28, 10),
    },
    {
      id: "reporter-liza",
      full_name: "Ate Liza",
      mobile_number: DEMO_REPORTERS["reporter-liza"].mobile,
      location: "Brgy. 1, Calamba",
      role: "citizen",
      responder_kind: null,
      account_status: "active",
      created_at: manilaOffset(-21, 14),
    },
    {
      id: "reporter-jun",
      full_name: "Jun Dela Cruz",
      mobile_number: DEMO_REPORTERS["reporter-jun"].mobile,
      location: "Canlubang, Calamba",
      role: "citizen",
      responder_kind: null,
      account_status: "active",
      created_at: manilaOffset(-14, 9),
    },
    {
      id: "demo-responder-1",
      full_name: "BFP Calamba",
      mobile_number: "+63 49 545 0001",
      location: "Brgy. 1, Calamba",
      role: "responder",
      responder_kind: "firefighter",
      account_status: "active",
      created_at: manilaOffset(-120, 8),
    },
    {
      id: "demo-responder-2",
      full_name: "PNP Mobile",
      mobile_number: "+63 49 545 0002",
      location: "Crossing, Calamba",
      role: "responder",
      responder_kind: "barangay",
      account_status: "active",
      created_at: manilaOffset(-120, 8),
    },
    {
      id: "demo-responder-3",
      full_name: "CDRRMO Watch",
      mobile_number: "+63 49 545 0003",
      location: "City Hall, Calamba",
      role: "responder",
      responder_kind: "rescue_volunteer",
      account_status: "active",
      created_at: manilaOffset(-90, 8),
    },
    {
      id: "demo-responder-4",
      full_name: "EMS Unit 2",
      mobile_number: "+63 49 545 0004",
      location: "Parian, Calamba",
      role: "responder",
      responder_kind: "ambulance",
      account_status: "active",
      created_at: manilaOffset(-90, 8),
    },
    {
      id: DEMO_ADMIN.id,
      full_name: DEMO_ADMIN.name,
      mobile_number: "+63 49 545 0100",
      location: "Brgy. Hall, Calamba",
      role: "admin",
      responder_kind: null,
      account_status: "active",
      created_at: manilaOffset(-200, 8),
    },
  ];
  for (const citizen of citizens) putCitizen(citizen);

  const history: {
    reporter: SosActor;
    type: SosType;
    lat: number;
    lng: number;
    location_label: string;
    notes: string;
    created_at: string;
    assigned_at?: string;
    en_route_at?: string;
    resolved_at?: string;
  }[] = [
    {
      reporter: { id: "reporter-maria", role: "citizen", name: "Maria Santos" },
      type: "fire",
      lat: 14.2122,
      lng: 121.1641,
      location_label: "Mabini St, Brgy. 1",
      notes: "Kitchen fire contained by neighbors.",
      created_at: manilaOffset(-6, 7, 10),
      assigned_at: manilaOffset(-6, 7, 18),
      resolved_at: manilaOffset(-6, 8, 40),
    },
    {
      reporter: { id: "reporter-ren", role: "citizen", name: "Kuya Ren" },
      type: "flood",
      lat: 14.2088,
      lng: 121.1672,
      location_label: "Bucal riverside",
      notes: "Water receded after pumping.",
      created_at: manilaOffset(-5, 16, 5),
      assigned_at: manilaOffset(-5, 16, 20),
      en_route_at: manilaOffset(-5, 16, 28),
      resolved_at: manilaOffset(-5, 18, 10),
    },
    {
      reporter: { id: "reporter-jun", role: "citizen", name: "Jun Dela Cruz" },
      type: "accident",
      lat: 14.2051,
      lng: 121.152,
      location_label: "Canlubang industrial road",
      notes: "Motorcycle down. Patient transported.",
      created_at: manilaOffset(-3, 11, 40),
      assigned_at: manilaOffset(-3, 11, 47),
      resolved_at: manilaOffset(-3, 12, 30),
    },
    {
      reporter: { id: "reporter-liza", role: "citizen", name: "Ate Liza" },
      type: "ambulance",
      lat: 14.214,
      lng: 121.1644,
      location_label: "Parian covered court",
      notes: "Elderly resident, shortness of breath.",
      created_at: manilaOffset(-2, 19, 12),
      assigned_at: manilaOffset(-2, 19, 16),
      en_route_at: manilaOffset(-2, 19, 22),
      resolved_at: manilaOffset(-2, 20, 5),
    },
    {
      reporter: { id: "reporter-ren", role: "citizen", name: "Kuya Ren" },
      type: "police",
      lat: 14.2104,
      lng: 121.1661,
      location_label: "Crossing jeepney bay",
      notes: "Bag snatching. Suspect fled on motorcycle.",
      created_at: manilaOffset(-1, 13, 8),
      assigned_at: manilaOffset(-1, 13, 20),
    },
  ];

  for (const row of history) {
    const created = memoryCreateIncident(row, row.reporter);
    memoryStampTimeline(created.id, {
      created_at: row.created_at,
      assigned_at: row.assigned_at,
      en_route_at: row.en_route_at,
      resolved_at: row.resolved_at,
    });
  }

  const live = memoryListAllIncidents().filter((row) =>
    ["fire", "flood", "ambulance", "accident"].includes(row.type) &&
    !history.some((item) => item.notes === row.notes),
  );
  const fire = live.find((row) => row.type === "fire");
  if (fire) {
    memoryStampTimeline(fire.id, {
      created_at: manilaOffset(0, 16, 48),
      assigned_at: manilaOffset(0, 16, 54),
    });
  }
  const medical = live.find((row) => row.type === "ambulance");
  if (medical) {
    memoryStampTimeline(medical.id, {
      created_at: manilaOffset(0, 15, 12),
      assigned_at: manilaOffset(0, 15, 18),
      en_route_at: manilaOffset(0, 15, 24),
      resolved_at: manilaOffset(0, 16, 2),
    });
  }

  putAnnouncement({
    id: "ann-rain",
    title: "Orange rainfall warning",
    body: "Expect flooding in Crossing, Bucal, and low-lying barangays through 10 PM. Avoid the underpass.",
    source: "CDRRMO Calamba",
    priority: "urgent",
    status: "published",
    author_id: DEMO_ADMIN.id,
    published_at: manilaOffset(0, 16, 5),
    created_at: manilaOffset(0, 16, 5),
    updated_at: manilaOffset(0, 16, 5),
  });
  putAnnouncement({
    id: "ann-rizal",
    title: "Rizal Ave partial closure",
    body: "One lane closed for fire operations. Use National Highway as alternate route.",
    source: "LGU Calamba",
    priority: "urgent",
    status: "published",
    author_id: DEMO_ADMIN.id,
    published_at: manilaOffset(0, 16, 50),
    created_at: manilaOffset(0, 16, 50),
    updated_at: manilaOffset(0, 16, 50),
  });
  putAnnouncement({
    id: "ann-bfp",
    title: "Hotline reminder",
    body: "For structure fires call 911 or report in-app. Do not re-enter smoke-filled buildings.",
    source: "BFP Calamba",
    priority: "normal",
    status: "published",
    author_id: DEMO_ADMIN.id,
    published_at: manilaOffset(0, 12),
    created_at: manilaOffset(0, 12),
    updated_at: manilaOffset(0, 12),
  });
  putAnnouncement({
    id: "ann-draft-curfew",
    title: "Barangay assembly tonight",
    body: "Draft: covered court, 7 PM. Confirm sound system before publishing.",
    source: "Barangay Hall",
    priority: "normal",
    status: "draft",
    author_id: DEMO_ADMIN.id,
    published_at: null,
    created_at: created,
    updated_at: created,
  });

  putBroadcast({
    id: "bc-flood",
    title: "Flood advisory — Crossing underpass",
    body: "Do not cross the underpass. Water is rising. Proceed to Brgy. 1 covered court if you need shelter.",
    severity: "critical",
    audience: "all",
    status: "sent",
    reach_count: 9,
    author_id: DEMO_ADMIN.id,
    sent_at: manilaOffset(0, 16, 12),
    created_at: manilaOffset(0, 16, 10),
  });
  putBroadcast({
    id: "bc-responders",
    title: "All EMS units on standby",
    body: "Medical surge possible after the rainfall warning. Keep Unit 2 staged near CMC.",
    severity: "warning",
    audience: "responders",
    status: "sent",
    reach_count: 4,
    author_id: DEMO_ADMIN.id,
    sent_at: manilaOffset(0, 15, 40),
    created_at: manilaOffset(0, 15, 38),
  });

  putReport({
    id: "rep-rizal-fire",
    type: "fire",
    title: "Residential Fire on Rizal Ave",
    address: "Rizal Ave, Brgy. 1",
    summary: "Visible flames from a two-storey house. Occupants evacuated.",
    reporter_name: "Maria Santos",
    reporter_id: "reporter-maria",
    status: "dispatched",
    incident_id: fire?.id ?? null,
    created_at: manilaOffset(0, 16, 48),
  });
  putReport({
    id: "rep-crossing-flood",
    type: "flood",
    title: "Flash Flood at Crossing",
    address: "National Hwy, Crossing",
    summary: "Knee-deep water stalling traffic near the underpass.",
    reporter_name: "Kuya Ren",
    reporter_id: "reporter-ren",
    status: "verified",
    incident_id: null,
    created_at: manilaOffset(0, 16, 41),
  });
  putReport({
    id: "rep-bucal-wire",
    type: "accident",
    title: "Downed live wire after rain",
    address: "Bucal Proper, Calamba",
    summary: "Sparking cable across the road. No injuries reported yet.",
    reporter_name: "Anonymous citizen",
    reporter_id: null,
    status: "pending",
    incident_id: null,
    created_at: manilaOffset(0, 16, 22),
  });
  putReport({
    id: "rep-slex",
    type: "accident",
    title: "Vehicular Accident on SLEX",
    address: "SLEX northbound, Canlubang",
    summary: "Two-vehicle collision. One lane blocked.",
    reporter_name: "Jun Dela Cruz",
    reporter_id: "reporter-jun",
    status: "verified",
    incident_id: null,
    created_at: manilaOffset(0, 16, 35),
  });
}

export function memoryListCitizens() {
  seedAdminPortal();
  return [...store().citizens.values()].sort((a, b) =>
    a.full_name.localeCompare(b.full_name),
  );
}

export function memoryGetCitizen(id: string) {
  seedAdminPortal();
  return store().citizens.get(id) ?? null;
}

export function memoryUpdateCitizen(id: string, patch: Partial<AdminCitizen>) {
  const current = memoryGetCitizen(id);
  if (!current) return null;
  const next = { ...current, ...patch, id: current.id, created_at: current.created_at };
  putCitizen(next);
  return next;
}

export function memoryListAnnouncements() {
  seedAdminPortal();
  return [...store().announcements.values()].sort(
    (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
  );
}

export function memoryListPublishedAnnouncements() {
  return memoryListAnnouncements().filter((row) => row.status === "published");
}

export function memoryCreateAnnouncement(
  input: Omit<AdminAnnouncement, "id" | "created_at" | "updated_at" | "published_at"> & {
    published_at?: string | null;
  },
) {
  seedAdminPortal();
  const now = isoNow();
  const row: AdminAnnouncement = {
    id: crypto.randomUUID(),
    title: input.title,
    body: input.body,
    source: input.source,
    priority: input.priority,
    status: input.status,
    author_id: input.author_id,
    published_at: input.status === "published" ? now : (input.published_at ?? null),
    created_at: now,
    updated_at: now,
  };
  putAnnouncement(row);
  return row;
}

export function memoryUpdateAnnouncement(id: string, patch: Partial<AdminAnnouncement>) {
  const current = memoryListAnnouncements().find((row) => row.id === id);
  if (!current) return null;
  const next: AdminAnnouncement = {
    ...current,
    ...patch,
    id: current.id,
    updated_at: isoNow(),
    published_at:
      patch.status === "published"
        ? patch.published_at ?? current.published_at ?? isoNow()
        : patch.status === "draft"
          ? current.published_at
          : (patch.published_at ?? current.published_at),
  };
  putAnnouncement(next);
  return next;
}

export function memoryDeleteAnnouncement(id: string) {
  seedAdminPortal();
  return store().announcements.delete(id);
}

export function memoryListBroadcasts() {
  seedAdminPortal();
  return [...store().broadcasts.values()].sort(
    (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
  );
}

export function audienceSize(audience: BroadcastAudience) {
  const rows = memoryListCitizens().filter((row) => row.account_status === "active");
  if (audience === "citizens") return rows.filter((row) => row.role === "citizen").length;
  if (audience === "responders") return rows.filter((row) => row.role === "responder").length;
  return rows.length;
}

export function memoryCreateBroadcast(
  input: Omit<AdminBroadcast, "id" | "created_at" | "sent_at" | "reach_count" | "status">,
) {
  seedAdminPortal();
  const row: AdminBroadcast = {
    id: crypto.randomUUID(),
    title: input.title,
    body: input.body,
    severity: input.severity,
    audience: input.audience,
    status: "draft",
    reach_count: 0,
    author_id: input.author_id,
    sent_at: null,
    created_at: isoNow(),
  };
  putBroadcast(row);
  return row;
}

export function memorySendBroadcast(id: string) {
  const current = memoryListBroadcasts().find((row) => row.id === id);
  if (!current) return null;
  const next: AdminBroadcast = {
    ...current,
    status: "sent",
    sent_at: isoNow(),
    reach_count: audienceSize(current.audience),
  };
  putBroadcast(next);
  return next;
}

export function memoryListReports() {
  seedAdminPortal();
  return [...store().reports.values()].sort(
    (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
  );
}

export function memoryUpdateReport(id: string, patch: Partial<AdminReport>) {
  const current = memoryListReports().find((row) => row.id === id);
  if (!current) return null;
  const next = { ...current, ...patch, id: current.id };
  putReport(next);
  return next;
}
