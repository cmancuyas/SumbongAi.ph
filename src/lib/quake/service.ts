import { getCurrentProfile, getSessionUser } from "@/lib/auth/session";
import { haversineKm } from "@/lib/maps/geo";
import { fetchOfficialQuakes, nearestEarthquakeId, withAlert } from "@/lib/quake/ingest";
import {
  DEMO_QUAKE_ACTOR,
  memoryAnalytics,
  memoryCreateFeltReport,
  memoryFeed,
  memoryGetEarthquake,
  memoryLastSyncAt,
  memoryListDamageReports,
  memoryListEarthquakes,
  memoryListFeltReports,
  memorySetSources,
  memoryUpsertOfficial,
} from "@/lib/quake/store";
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
import {
  publishQuakeAlert,
  publishQuakeDamage,
  publishQuakeFelt,
  publishQuakeNew,
} from "@/lib/realtime/publish";
import { isDemoMode, isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const SYNC_STALE_MS = 5 * 60 * 1000;

export async function getQuakeActor(): Promise<EarthquakeActor | null> {
  const user = await getSessionUser();
  if (user) {
    const profile = await getCurrentProfile();
    return {
      id: user.id,
      role: profile?.role ?? "citizen",
      name: profile?.full_name || user.email || "Citizen",
    };
  }
  if (isDemoMode()) return DEMO_QUAKE_ACTOR;
  return null;
}

function isAlert(quake: Earthquake) {
  return quake.alert_level !== "info";
}

export async function listEarthquakes(): Promise<Earthquake[]> {
  if (!isSupabaseConfigured()) return memoryListEarthquakes();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("earthquakes")
    .select("*")
    .order("occurred_at", { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listFeltReports(): Promise<EarthquakeReport[]> {
  if (!isSupabaseConfigured()) return memoryListFeltReports();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("earthquake_reports")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listDamageReports(): Promise<EarthquakeDamageReport[]> {
  if (!isSupabaseConfigured()) return memoryListDamageReports();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("earthquake_damage_reports")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getEarthquake(
  id: string,
): Promise<EarthquakeDetail | null> {
  if (!isSupabaseConfigured()) return memoryGetEarthquake(id);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("earthquakes").select("*").eq("id", id).maybeSingle();
  if (error || !data) return null;
  const [{ data: reports }, { data: damage }] = await Promise.all([
    supabase
      .from("earthquake_reports")
      .select("*")
      .eq("earthquake_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("earthquake_damage_reports")
      .select("*")
      .eq("earthquake_id", id)
      .order("created_at", { ascending: false }),
  ]);
  return {
    ...data,
    reports: reports ?? [],
    damage_reports: damage ?? [],
  };
}

async function persistOfficial(drafts: OfficialQuakeDraft[]) {
  if (!isSupabaseConfigured()) {
    return memoryUpsertOfficial(drafts);
  }

  const existing = await listEarthquakes();
  const created: Earthquake[] = [];
  const supabase = await createSupabaseServerClient();

  for (const raw of drafts) {
    const draft = withAlert(raw);
    const duplicate = existing.find(
      (row) =>
        (row.source === draft.source && row.source_event_id === draft.source_event_id) ||
        (Math.abs(+new Date(row.occurred_at) - +new Date(draft.occurred_at)) < 15 * 60 * 1000 &&
          haversineKm(row, draft) < 35 &&
          Math.abs(row.magnitude - draft.magnitude) < 0.4),
    );
    if (duplicate) continue;

    const { data, error } = await supabase.rpc("upsert_official_earthquake", {
      p_source: draft.source,
      p_source_event_id: draft.source_event_id,
      p_magnitude: draft.magnitude,
      p_depth_km: draft.depth_km,
      p_lat: draft.lat,
      p_lng: draft.lng,
      p_location_label: draft.location_label,
      p_occurred_at: draft.occurred_at,
      p_bulletin_url: draft.bulletin_url,
      p_alert_level: draft.alert_level,
    });
    if (error) throw new Error(error.message);
    const id = typeof data === "string" ? data : null;
    const row = id ? await getEarthquake(id) : null;
    if (row) {
      created.push(row);
      existing.unshift(row);
    }
  }

  return created;
}

let lastSyncAttempt = 0;
let lastSources = { phivolcs: false, usgs: false };

export async function syncOfficialEarthquakes(force = false) {
  const stale =
    isSupabaseConfigured()
      ? Date.now() - lastSyncAttempt > SYNC_STALE_MS
      : !memoryLastSyncAt() || Date.now() - +new Date(memoryLastSyncAt()!) > SYNC_STALE_MS;

  if (!force && !stale) {
    return { created: [] as Earthquake[], sources: lastSources };
  }

  lastSyncAttempt = Date.now();
  const ingested = await fetchOfficialQuakes(7);
  lastSources = ingested.sources;
  if (!isSupabaseConfigured()) memorySetSources(ingested.sources);

  const created = ingested.drafts.length ? await persistOfficial(ingested.drafts) : [];
  for (const quake of created) {
    publishQuakeNew(quake);
    if (isAlert(quake)) publishQuakeAlert(quake);
  }
  return { created, sources: ingested.sources };
}

export async function getEarthquakeFeed(): Promise<EarthquakeFeed> {
  await syncOfficialEarthquakes().catch(() => null);
  if (!isSupabaseConfigured()) return memoryFeed();

  const [earthquakes, reports, damage] = await Promise.all([
    listEarthquakes(),
    listFeltReports(),
    listDamageReports(),
  ]);
  return {
    earthquakes,
    reports,
    damage,
    synced_at: new Date().toISOString(),
    sources: lastSources,
  };
}

export async function createFeltReport(input: CreateFeltInput, actor: EarthquakeActor) {
  const description = input.description.trim();
  if (description.length < 4) {
    throw new Error("Add a short description of what you felt");
  }

  if (!isSupabaseConfigured()) {
    const created = memoryCreateFeltReport(input, actor);
    publishQuakeFelt(created.report);
    if (created.damage) publishQuakeDamage(created.damage);
    return created;
  }

  const earthquakes = await listEarthquakes();
  const earthquakeId =
    input.earthquake_id ||
    nearestEarthquakeId(
      { lat: input.lat, lng: input.lng, at: new Date().toISOString() },
      earthquakes,
    );

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("earthquake_reports")
    .insert({
      earthquake_id: earthquakeId,
      reporter_id: actor.id,
      intensity: input.intensity,
      description,
      lat: input.lat,
      lng: input.lng,
      accuracy_m: input.accuracy_m ?? null,
      location_label: input.location_label ?? null,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Could not file felt report");

  let damage: EarthquakeDamageReport | null = null;
  if (input.damage) {
    const { data: damageRow, error: damageError } = await supabase
      .from("earthquake_damage_reports")
      .insert({
        earthquake_id: earthquakeId,
        felt_report_id: data.id,
        reporter_id: actor.id,
        damage: input.damage,
        description,
        lat: input.lat,
        lng: input.lng,
        location_label: input.location_label ?? null,
      })
      .select("*")
      .single();
    if (damageError) throw new Error(damageError.message);
    damage = damageRow;
  }

  publishQuakeFelt(data);
  if (damage) publishQuakeDamage(damage);
  return { report: data, damage };
}

export async function getEarthquakeAnalytics(): Promise<EarthquakeAnalytics> {
  await syncOfficialEarthquakes().catch(() => null);
  if (!isSupabaseConfigured()) return memoryAnalytics();

  const [earthquakes, reports, damage] = await Promise.all([
    listEarthquakes(),
    listFeltReports(),
    listDamageReports(),
  ]);
  const day = 24 * 60 * 60 * 1000;
  const now = Date.now();
  const week = earthquakes.filter((row) => now - +new Date(row.occurred_at) <= 7 * day);

  const trend = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const next = new Date(date);
    next.setDate(date.getDate() + 1);
    return {
      date: date.toISOString().slice(0, 10),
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
    official24h: earthquakes.filter((row) => now - +new Date(row.occurred_at) <= day).length,
    official7d: week.length,
    felt24h: reports.filter((row) => now - +new Date(row.created_at) <= day).length,
    damage24h: damage.filter((row) => now - +new Date(row.created_at) <= day).length,
    maxMagnitude7d: week.length ? Math.max(...week.map((row) => row.magnitude)) : null,
    latest: earthquakes[0] ?? null,
    alerts: earthquakes.filter((row) => row.alert_level !== "info").slice(0, 8),
    byIntensity: (["weak", "light", "moderate", "strong", "violent"] as const).map((key) => ({
      key,
      count: reports.filter((row) => row.intensity === key).length,
    })),
    byDamage: (
      [
        "no_damage",
        "cracked_walls",
        "fallen_objects",
        "structural_damage",
        "injuries",
      ] as const
    ).map((key) => ({
      key,
      count: damage.filter((row) => row.damage === key).length,
    })),
    trend,
  };
}
