import { alertLevelFor } from "@/lib/quake/constants";
import { haversineKm } from "@/lib/maps/geo";
import { CALAMBA_CENTER } from "@/lib/maps/geo";
import { nearestEarthquakeId } from "@/lib/quake/ingest";
import type {
  CreateFeltInput,
  Earthquake,
  EarthquakeActor,
  EarthquakeAnalytics,
  EarthquakeDamageReport,
  EarthquakeDetail,
  EarthquakeFeed,
  EarthquakeReport,
  OfficialQuakeDraft,
} from "@/lib/quake/types";
import { DAMAGE_LEVELS, FELT_INTENSITIES } from "@/lib/quake/types";
import { DEMO_ACTOR } from "@/lib/sos/store";

type QuakeStore = {
  seeded: boolean;
  lastSyncAt: string | null;
  sources: { phivolcs: boolean; usgs: boolean };
  earthquakes: Map<string, Earthquake>;
  reports: Map<string, EarthquakeReport>;
  damage: Map<string, EarthquakeDamageReport>;
};

const globalForQuake = globalThis as typeof globalThis & {
  __sumbongQuake?: QuakeStore;
};

function store(): QuakeStore {
  if (!globalForQuake.__sumbongQuake) {
    globalForQuake.__sumbongQuake = {
      seeded: false,
      lastSyncAt: null,
      sources: { phivolcs: false, usgs: false },
      earthquakes: new Map(),
      reports: new Map(),
      damage: new Map(),
    };
  }
  return globalForQuake.__sumbongQuake;
}

export const DEMO_QUAKE_ACTOR: EarthquakeActor = {
  id: DEMO_ACTOR.id,
  role: DEMO_ACTOR.role,
  name: DEMO_ACTOR.name,
};

function nowIso() {
  return new Date().toISOString();
}

function hoursAgo(hours: number) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

function seedIfNeeded() {
  const memory = store();
  if (memory.seeded) return;
  memory.seeded = true;

  const official: Earthquake[] = [
    {
      id: "b2e0e001-0001-4000-8000-000000000001",
      source: "phivolcs",
      source_event_id: "phivolcs:demo-batangas",
      magnitude: 4.6,
      depth_km: 18,
      lat: 13.92,
      lng: 121.12,
      location_label: "012 km N 18° E of San Juan (Batangas)",
      occurred_at: hoursAgo(3),
      bulletin_url: "https://earthquake.phivolcs.dost.gov.ph/",
      alert_level: "advisory",
      felt_count: 0,
      damage_count: 0,
      created_at: hoursAgo(3),
      updated_at: hoursAgo(3),
    },
    {
      id: "b2e0e001-0001-4000-8000-000000000002",
      source: "usgs",
      source_event_id: "usgs:demo-laguna",
      magnitude: 3.2,
      depth_km: 11,
      lat: 14.18,
      lng: 121.22,
      location_label: "008 km S 12° E of Calamba City (Laguna)",
      occurred_at: hoursAgo(14),
      bulletin_url: "https://earthquake.usgs.gov/",
      alert_level: "watch",
      felt_count: 0,
      damage_count: 0,
      created_at: hoursAgo(14),
      updated_at: hoursAgo(14),
    },
    {
      id: "b2e0e001-0001-4000-8000-000000000003",
      source: "phivolcs",
      source_event_id: "phivolcs:demo-mindoro",
      magnitude: 5.1,
      depth_km: 32,
      lat: 13.41,
      lng: 120.98,
      location_label: "021 km N 40° E of Calapan City (Oriental Mindoro)",
      occurred_at: hoursAgo(30),
      bulletin_url: "https://earthquake.phivolcs.dost.gov.ph/",
      alert_level: "advisory",
      felt_count: 0,
      damage_count: 0,
      created_at: hoursAgo(30),
      updated_at: hoursAgo(30),
    },
  ];

  for (const quake of official) {
    quake.alert_level = alertLevelFor(
      quake.magnitude,
      haversineKm(CALAMBA_CENTER, { lat: quake.lat, lng: quake.lng }),
    );
    memory.earthquakes.set(quake.id, quake);
  }

  const felt: EarthquakeReport[] = [
    {
      id: "c3e0e001-0001-4000-8000-000000000001",
      earthquake_id: official[0].id,
      reporter_id: "reporter-ana",
      reporter_name: "Ana Reyes",
      intensity: "moderate",
      description: "Rattled windows on the second floor. Lasted a few seconds.",
      lat: 14.2124,
      lng: 121.1641,
      accuracy_m: 14,
      location_label: "Brgy. 1, Calamba City",
      created_at: hoursAgo(2.8),
    },
    {
      id: "c3e0e001-0001-4000-8000-000000000002",
      earthquake_id: official[0].id,
      reporter_id: "reporter-juan",
      reporter_name: "Juan Dela Cruz",
      intensity: "strong",
      description: "Hard to stand near the market. People ran outside.",
      lat: 14.2088,
      lng: 121.1712,
      accuracy_m: 18,
      location_label: "Crossing Bayan, Calamba City",
      created_at: hoursAgo(2.7),
    },
    {
      id: "c3e0e001-0001-4000-8000-000000000003",
      earthquake_id: official[1].id,
      reporter_id: "reporter-lia",
      reporter_name: "Lia Santos",
      intensity: "light",
      description: "Light sway. Hanging lamp moved.",
      lat: 14.2161,
      lng: 121.1594,
      accuracy_m: 11,
      location_label: "Real, Calamba City",
      created_at: hoursAgo(13),
    },
    {
      id: "c3e0e001-0001-4000-8000-000000000004",
      earthquake_id: official[0].id,
      reporter_id: "reporter-marco",
      reporter_name: "Marco Villanueva",
      intensity: "weak",
      description: "Barely felt while seated.",
      lat: 14.2032,
      lng: 121.1528,
      accuracy_m: 22,
      location_label: "Bucal, Calamba City",
      created_at: hoursAgo(2.6),
    },
  ];

  for (const report of felt) memory.reports.set(report.id, report);

  const damage: EarthquakeDamageReport[] = [
    {
      id: "d4e0e001-0001-4000-8000-000000000001",
      earthquake_id: official[0].id,
      felt_report_id: felt[1].id,
      reporter_id: "reporter-juan",
      reporter_name: "Juan Dela Cruz",
      damage: "fallen_objects",
      description: "Glassware fell from the shelf.",
      lat: 14.2088,
      lng: 121.1712,
      location_label: "Crossing Bayan, Calamba City",
      created_at: hoursAgo(2.7),
    },
    {
      id: "d4e0e001-0001-4000-8000-000000000002",
      earthquake_id: official[0].id,
      felt_report_id: felt[0].id,
      reporter_id: "reporter-ana",
      reporter_name: "Ana Reyes",
      damage: "cracked_walls",
      description: "Hairline crack above the door frame.",
      lat: 14.2124,
      lng: 121.1641,
      location_label: "Brgy. 1, Calamba City",
      created_at: hoursAgo(2.8),
    },
  ];

  for (const row of damage) memory.damage.set(row.id, row);
  recount(official[0].id);
  recount(official[1].id);
}

function recount(earthquakeId: string) {
  const quake = store().earthquakes.get(earthquakeId);
  if (!quake) return;
  const felt = [...store().reports.values()].filter((row) => row.earthquake_id === earthquakeId).length;
  const damage = [...store().damage.values()].filter((row) => row.earthquake_id === earthquakeId).length;
  store().earthquakes.set(earthquakeId, { ...quake, felt_count: felt, damage_count: damage, updated_at: nowIso() });
}

export function memoryListEarthquakes(): Earthquake[] {
  seedIfNeeded();
  return [...store().earthquakes.values()].sort(
    (a, b) => +new Date(b.occurred_at) - +new Date(a.occurred_at),
  );
}

export function memoryListFeltReports(): EarthquakeReport[] {
  seedIfNeeded();
  return [...store().reports.values()].sort(
    (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
  );
}

export function memoryListDamageReports(): EarthquakeDamageReport[] {
  seedIfNeeded();
  return [...store().damage.values()].sort(
    (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
  );
}

export function memoryGetEarthquake(id: string): EarthquakeDetail | null {
  seedIfNeeded();
  const quake = store().earthquakes.get(id);
  if (!quake) return null;
  return {
    ...quake,
    reports: memoryListFeltReports().filter((row) => row.earthquake_id === id),
    damage_reports: memoryListDamageReports().filter((row) => row.earthquake_id === id),
  };
}

export function memoryUpsertOfficial(drafts: OfficialQuakeDraft[]) {
  seedIfNeeded();
  const created: Earthquake[] = [];
  const existing = memoryListEarthquakes();

  for (const draft of drafts) {
    const match = existing.find(
      (row) =>
        (row.source === draft.source && row.source_event_id === draft.source_event_id) ||
        (Math.abs(+new Date(row.occurred_at) - +new Date(draft.occurred_at)) < 15 * 60 * 1000 &&
          haversineKm(row, draft) < 35 &&
          Math.abs(row.magnitude - draft.magnitude) < 0.4),
    );
    if (match) continue;
    const now = nowIso();
    const row: Earthquake = {
      id: crypto.randomUUID(),
      ...draft,
      alert_level: alertLevelFor(
        draft.magnitude,
        haversineKm(CALAMBA_CENTER, { lat: draft.lat, lng: draft.lng }),
      ),
      felt_count: 0,
      damage_count: 0,
      created_at: now,
      updated_at: now,
    };
    store().earthquakes.set(row.id, row);
    existing.unshift(row);
    created.push(row);
  }

  store().lastSyncAt = nowIso();
  return created;
}

export function memorySetSources(sources: { phivolcs: boolean; usgs: boolean }) {
  store().sources = sources;
}

export function memoryGetSources() {
  seedIfNeeded();
  return store().sources;
}

export function memoryLastSyncAt() {
  seedIfNeeded();
  return store().lastSyncAt;
}

export function memoryCreateFeltReport(
  input: CreateFeltInput,
  actor: EarthquakeActor,
): { report: EarthquakeReport; damage: EarthquakeDamageReport | null } {
  seedIfNeeded();
  const created = nowIso();
  const earthquakeId =
    input.earthquake_id ||
    nearestEarthquakeId(
      { lat: input.lat, lng: input.lng, at: created },
      memoryListEarthquakes(),
    );

  const report: EarthquakeReport = {
    id: crypto.randomUUID(),
    earthquake_id: earthquakeId,
    reporter_id: actor.id,
    reporter_name: actor.name,
    intensity: input.intensity,
    description: input.description.trim(),
    lat: input.lat,
    lng: input.lng,
    accuracy_m: input.accuracy_m ?? null,
    location_label: input.location_label ?? null,
    created_at: created,
  };
  store().reports.set(report.id, report);

  let damage: EarthquakeDamageReport | null = null;
  if (input.damage) {
    damage = {
      id: crypto.randomUUID(),
      earthquake_id: earthquakeId,
      felt_report_id: report.id,
      reporter_id: actor.id,
      reporter_name: actor.name,
      damage: input.damage,
      description: input.description.trim(),
      lat: input.lat,
      lng: input.lng,
      location_label: input.location_label ?? null,
      created_at: created,
    };
    store().damage.set(damage.id, damage);
  }

  if (earthquakeId) recount(earthquakeId);
  return { report, damage };
}

export function memoryFeed(): EarthquakeFeed {
  return {
    earthquakes: memoryListEarthquakes(),
    reports: memoryListFeltReports(),
    damage: memoryListDamageReports(),
    synced_at: memoryLastSyncAt() ?? nowIso(),
    sources: memoryGetSources(),
  };
}

export function memoryAnalytics(): EarthquakeAnalytics {
  const earthquakes = memoryListEarthquakes();
  const reports = memoryListFeltReports();
  const damage = memoryListDamageReports();
  const day = 24 * 60 * 60 * 1000;
  const now = Date.now();

  const official24h = earthquakes.filter((row) => now - +new Date(row.occurred_at) <= day).length;
  const official7d = earthquakes.filter((row) => now - +new Date(row.occurred_at) <= 7 * day).length;
  const felt24h = reports.filter((row) => now - +new Date(row.created_at) <= day).length;
  const damage24h = damage.filter((row) => now - +new Date(row.created_at) <= day).length;
  const week = earthquakes.filter((row) => now - +new Date(row.occurred_at) <= 7 * day);
  const maxMagnitude7d = week.length ? Math.max(...week.map((row) => row.magnitude)) : null;

  const trend = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    const next = new Date(date);
    next.setDate(date.getDate() + 1);
    return {
      date: key,
      label: date.toLocaleDateString("en-PH", { weekday: "short" }),
      official: earthquakes.filter((row) => {
        const t = +new Date(row.occurred_at);
        return t >= +date && t < +next;
      }).length,
      felt: reports.filter((row) => {
        const t = +new Date(row.created_at);
        return t >= +date && t < +next;
      }).length,
    };
  });

  return {
    official24h,
    official7d,
    felt24h,
    damage24h,
    maxMagnitude7d,
    latest: earthquakes[0] ?? null,
    alerts: earthquakes.filter((row) => row.alert_level !== "info").slice(0, 8),
    byIntensity: FELT_INTENSITIES.map((key) => ({
      key,
      count: reports.filter((row) => row.intensity === key).length,
    })),
    byDamage: DAMAGE_LEVELS.map((key) => ({
      key,
      count: damage.filter((row) => row.damage === key).length,
    })),
    trend,
  };
}
