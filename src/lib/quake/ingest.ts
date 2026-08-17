import { CALAMBA_CENTER, haversineKm } from "@/lib/maps/geo";
import {
  PH_BBOX,
  PHIVOLCS_LATEST_URL,
  USGS_FDSN_URL,
  alertLevelFor,
} from "@/lib/quake/constants";
import type { OfficialQuakeDraft } from "@/lib/quake/types";

const MONTHS: Record<string, number> = {
  january: 0,
  february: 1,
  march: 2,
  april: 3,
  may: 4,
  june: 5,
  july: 6,
  august: 7,
  september: 8,
  october: 9,
  november: 10,
  december: 11,
};

export type IngestResult = {
  drafts: OfficialQuakeDraft[];
  sources: { phivolcs: boolean; usgs: boolean };
};

function inPhilippines(lat: number, lng: number) {
  return (
    lat >= PH_BBOX.minLatitude &&
    lat <= PH_BBOX.maxLatitude &&
    lng >= PH_BBOX.minLongitude &&
    lng <= PH_BBOX.maxLongitude
  );
}

export function withAlert(draft: OfficialQuakeDraft) {
  const distanceKm = haversineKm(CALAMBA_CENTER, { lat: draft.lat, lng: draft.lng });
  return {
    ...draft,
    alert_level: alertLevelFor(draft.magnitude, distanceKm),
  };
}

function parsePhivolcsDate(value: string) {
  const match = value
    .trim()
    .match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})\s+-\s+(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  const [, day, monthName, year, hourRaw, minute, meridian] = match;
  const month = MONTHS[monthName.toLowerCase()];
  if (month == null) return null;
  let hour = Number(hourRaw) % 12;
  if (meridian.toUpperCase() === "PM") hour += 12;
  const utc = Date.UTC(Number(year), month, Number(day), hour - 8, Number(minute));
  if (!Number.isFinite(utc)) return null;
  return new Date(utc).toISOString();
}

function decodeEntities(value: string) {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&deg;/gi, "°")
    .replace(/&#\d+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function parsePhivolcsHtml(html: string): OfficialQuakeDraft[] {
  const rows: OfficialQuakeDraft[] = [];
  const rowRe =
    /<tr[^>]*>[\s\S]*?<\/tr>/gi;
  for (const row of html.match(rowRe) ?? []) {
    const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((cell) =>
      decodeEntities(cell[1].replace(/<[^>]+>/g, " ")),
    );
    if (cells.length < 6) continue;
    const occurredAt = parsePhivolcsDate(cells[0]);
    const lat = Number(cells[1]);
    const lng = Number(cells[2]);
    const depth = Number(cells[3]);
    const magnitude = Number(cells[4]);
    const location = cells[5];
    if (!occurredAt || !Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isFinite(magnitude)) {
      continue;
    }
    if (!inPhilippines(lat, lng) || !location) continue;
    const sourceEventId = `phivolcs:${occurredAt}:${lat.toFixed(2)}:${lng.toFixed(2)}:${magnitude.toFixed(1)}`;
    rows.push({
      source: "phivolcs",
      source_event_id: sourceEventId,
      magnitude,
      depth_km: Number.isFinite(depth) ? depth : null,
      lat,
      lng,
      location_label: location,
      occurred_at: occurredAt,
      bulletin_url: PHIVOLCS_LATEST_URL,
    });
  }
  return rows;
}

type UsgsFeature = {
  id?: string;
  properties?: {
    mag?: number | null;
    place?: string | null;
    time?: number | null;
    url?: string | null;
  };
  geometry?: { coordinates?: number[] };
};

export function parseUsgsGeoJson(payload: { features?: UsgsFeature[] }): OfficialQuakeDraft[] {
  const rows: OfficialQuakeDraft[] = [];
  for (const feature of payload.features ?? []) {
    const id = feature.id;
    const mag = feature.properties?.mag;
    const coords = feature.geometry?.coordinates;
    const time = feature.properties?.time;
    if (!id || mag == null || !coords || coords.length < 2 || !time) continue;
    const lng = Number(coords[0]);
    const lat = Number(coords[1]);
    const depth = coords[2] == null ? null : Number(coords[2]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || !inPhilippines(lat, lng)) continue;
    rows.push({
      source: "usgs",
      source_event_id: `usgs:${id}`,
      magnitude: mag,
      depth_km: depth != null && Number.isFinite(depth) ? depth : null,
      lat,
      lng,
      location_label: feature.properties?.place || "Philippines",
      occurred_at: new Date(time).toISOString(),
      bulletin_url: feature.properties?.url ?? null,
    });
  }
  return rows;
}

export function dedupeDrafts(incoming: OfficialQuakeDraft[]) {
  const unique: OfficialQuakeDraft[] = [];
  for (const draft of incoming.sort((a, b) => +new Date(b.occurred_at) - +new Date(a.occurred_at))) {
    const duplicate = unique.find(
      (row) =>
        Math.abs(+new Date(row.occurred_at) - +new Date(draft.occurred_at)) < 15 * 60 * 1000 &&
        haversineKm(row, draft) < 35 &&
        Math.abs(row.magnitude - draft.magnitude) < 0.4,
    );
    if (duplicate) {
      if (duplicate.source !== "phivolcs" && draft.source === "phivolcs") {
        const index = unique.indexOf(duplicate);
        unique[index] = { ...draft, bulletin_url: draft.bulletin_url || duplicate.bulletin_url };
      }
      continue;
    }
    unique.push(draft);
  }
  return unique;
}

async function fetchText(url: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "text/html,application/json",
        "User-Agent": "SumbongAI/1.0 (Calamba earthquake intelligence)",
      },
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchOfficialQuakes(days = 7): Promise<IngestResult> {
  const start = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const usgsUrl =
    `${USGS_FDSN_URL}?format=geojson&orderby=time&limit=100` +
    `&starttime=${start}` +
    `&minlatitude=${PH_BBOX.minLatitude}&maxlatitude=${PH_BBOX.maxLatitude}` +
    `&minlongitude=${PH_BBOX.minLongitude}&maxlongitude=${PH_BBOX.maxLongitude}` +
    `&minmagnitude=2.5`;

  const [phivolcs, usgs] = await Promise.allSettled([
    fetchText(PHIVOLCS_LATEST_URL),
    fetchText(usgsUrl),
  ]);

  const drafts: OfficialQuakeDraft[] = [];
  const sources = { phivolcs: false, usgs: false };

  if (phivolcs.status === "fulfilled") {
    const parsed = parsePhivolcsHtml(phivolcs.value);
    if (parsed.length) {
      sources.phivolcs = true;
      drafts.push(...parsed);
    }
  }

  if (usgs.status === "fulfilled") {
    try {
      const parsed = parseUsgsGeoJson(JSON.parse(usgs.value) as { features?: UsgsFeature[] });
      if (parsed.length) {
        sources.usgs = true;
        drafts.push(...parsed);
      }
    } catch {
      // USGS payload was not JSON.
    }
  }

  return { drafts: dedupeDrafts(drafts).slice(0, 80), sources };
}

export function nearestEarthquakeId<T extends { id: string; lat: number; lng: number; occurred_at: string }>(
  reportsAt: { lat: number; lng: number; at: string },
  earthquakes: T[],
) {
  const windowMs = 6 * 60 * 60 * 1000;
  let best: { id: string; score: number } | null = null;
  for (const quake of earthquakes) {
    const dt = Math.abs(+new Date(quake.occurred_at) - +new Date(reportsAt.at));
    if (dt > windowMs) continue;
    const km = haversineKm(reportsAt, quake);
    if (km > 400) continue;
    const score = km + dt / (60 * 1000);
    if (!best || score < best.score) best = { id: quake.id, score };
  }
  return best?.id ?? null;
}
