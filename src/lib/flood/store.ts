import { CALAMBA_FALLBACK } from "@/lib/flood/constants";
import type {
  CreateFloodInput,
  FloodActor,
  FloodConfirmation,
  FloodPhoto,
  FloodReport,
  FloodReportDetail,
  FloodReportStatus,
} from "@/lib/flood/types";
import { DEMO_ACTOR } from "@/lib/sos/store";

type MediaRow = { mime: string; bytes: Uint8Array };

type FloodStore = {
  seeded: boolean;
  reports: Map<string, FloodReport>;
  photos: Map<string, FloodPhoto[]>;
  confirmations: Map<string, FloodConfirmation[]>;
  media: Map<string, MediaRow>;
};

const globalForFlood = globalThis as typeof globalThis & {
  __sumbongFlood?: FloodStore;
};

function store(): FloodStore {
  if (!globalForFlood.__sumbongFlood) {
    globalForFlood.__sumbongFlood = {
      seeded: false,
      reports: new Map(),
      photos: new Map(),
      confirmations: new Map(),
      media: new Map(),
    };
  }
  return globalForFlood.__sumbongFlood;
}

export const DEMO_FLOOD_ACTOR: FloodActor = {
  id: DEMO_ACTOR.id,
  role: DEMO_ACTOR.role,
  name: DEMO_ACTOR.name,
};

function nowIso() {
  return new Date().toISOString();
}

function seedIfNeeded() {
  const memory = store();
  if (memory.seeded) return;
  memory.seeded = true;

  const created = nowIso();
  const seeds: FloodReport[] = [
    {
      id: "a1f0e001-0001-4000-8000-000000000001",
      reporter_id: "reporter-juan",
      reporter_name: "Juan Dela Cruz",
      level: "passable",
      status: "active",
      description: "Ankle-deep water along the gutter after the afternoon rain.",
      lat: 14.2112,
      lng: 121.1651,
      accuracy_m: 12,
      location_label: "Rizal Ave, Brgy. 1, Calamba City",
      confirmation_count: 4,
      photo_count: 0,
      created_at: created,
      updated_at: created,
    },
    {
      id: "a1f0e001-0001-4000-8000-000000000002",
      reporter_id: "reporter-ana",
      reporter_name: "Ana Reyes",
      level: "knee_deep",
      status: "active",
      description: "Knee-deep flood near the market. Tricycles are turning around.",
      lat: 14.2148,
      lng: 121.1694,
      accuracy_m: 18,
      location_label: "Crossing Bayan, Calamba City",
      confirmation_count: 9,
      photo_count: 0,
      created_at: created,
      updated_at: created,
    },
    {
      id: "a1f0e001-0001-4000-8000-000000000003",
      reporter_id: "reporter-marco",
      reporter_name: "Marco Villanueva",
      level: "waist_deep",
      status: "active",
      description: "Waist-deep water on the creek-side road. Do not attempt to cross.",
      lat: 14.2064,
      lng: 121.1598,
      accuracy_m: 22,
      location_label: "Bucal, Calamba City",
      confirmation_count: 15,
      photo_count: 0,
      created_at: created,
      updated_at: created,
    },
    {
      id: "a1f0e001-0001-4000-8000-000000000004",
      reporter_id: "reporter-lia",
      reporter_name: "Lia Santos",
      level: "dangerous",
      status: "active",
      description: "Fast current after the spillway. Families moving to higher ground.",
      lat: 14.2186,
      lng: 121.1542,
      accuracy_m: 16,
      location_label: "Barandal spillway approach, Calamba City",
      confirmation_count: 21,
      photo_count: 0,
      created_at: created,
      updated_at: created,
    },
  ];

  for (const report of seeds) {
    memory.reports.set(report.id, report);
    memory.photos.set(report.id, []);
    memory.confirmations.set(report.id, []);
  }
}

function withDetail(report: FloodReport, actorId: string): FloodReportDetail {
  const confirmations = store().confirmations.get(report.id) ?? [];
  return {
    ...report,
    photos: store().photos.get(report.id) ?? [],
    confirmed_by_me: confirmations.some((row) => row.user_id === actorId),
    is_own_report: report.reporter_id === actorId,
  };
}

export function memoryListFloodReports(): FloodReport[] {
  seedIfNeeded();
  return [...store().reports.values()].sort(
    (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
  );
}

export function memoryGetFloodReport(id: string, actorId: string): FloodReportDetail | null {
  seedIfNeeded();
  const report = store().reports.get(id);
  if (!report) return null;
  return withDetail(report, actorId);
}

export function memoryCreateFloodReport(
  input: CreateFloodInput,
  actor: FloodActor,
): FloodReportDetail {
  seedIfNeeded();
  const created = nowIso();
  const id = crypto.randomUUID();
  const urls = (input.photo_urls ?? []).filter(Boolean).slice(0, 6);
  const report: FloodReport = {
    id,
    reporter_id: actor.id,
    reporter_name: actor.name,
    level: input.level,
    status: "active",
    description: input.description.trim(),
    lat: input.lat,
    lng: input.lng,
    accuracy_m: input.accuracy_m ?? null,
    location_label: input.location_label ?? CALAMBA_FALLBACK.label,
    confirmation_count: 0,
    photo_count: urls.length,
    created_at: created,
    updated_at: created,
  };

  const photos: FloodPhoto[] = urls.map((url, index) => ({
    id: crypto.randomUUID(),
    report_id: id,
    reporter_id: actor.id,
    storage_path: url,
    public_url: url,
    sort_order: index,
    created_at: created,
  }));

  store().reports.set(id, report);
  store().photos.set(id, photos);
  store().confirmations.set(id, []);
  return withDetail(report, actor.id);
}

export function memoryConfirmFloodReport(
  id: string,
  actor: FloodActor,
): FloodReportDetail {
  seedIfNeeded();
  const report = store().reports.get(id);
  if (!report) throw new Error("Flood report not found");
  if (report.reporter_id === actor.id) {
    throw new Error("You cannot confirm your own flood report");
  }

  const existing = store().confirmations.get(id) ?? [];
  if (existing.some((row) => row.user_id === actor.id)) {
    return withDetail(report, actor.id);
  }

  const confirmation: FloodConfirmation = {
    id: crypto.randomUUID(),
    report_id: id,
    user_id: actor.id,
    created_at: nowIso(),
  };
  const nextCount = report.confirmation_count + 1;
  const updated: FloodReport = {
    ...report,
    confirmation_count: nextCount,
    updated_at: nowIso(),
  };
  store().reports.set(id, updated);
  store().confirmations.set(id, [...existing, confirmation]);
  return withDetail(updated, actor.id);
}

export function memoryUpdateFloodStatus(
  id: string,
  status: FloodReportStatus,
  actorId: string,
): FloodReportDetail | null {
  seedIfNeeded();
  const report = store().reports.get(id);
  if (!report) return null;
  const updated: FloodReport = {
    ...report,
    status,
    updated_at: nowIso(),
  };
  store().reports.set(id, updated);
  return withDetail(updated, actorId);
}

export function memorySaveFloodMedia(mime: string, bytes: Uint8Array) {
  seedIfNeeded();
  const id = crypto.randomUUID();
  store().media.set(id, { mime, bytes });
  return `/api/flood/media/${id}`;
}

export function memoryGetFloodMedia(id: string) {
  seedIfNeeded();
  return store().media.get(id) ?? null;
}
