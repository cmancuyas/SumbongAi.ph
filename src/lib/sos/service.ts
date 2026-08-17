import { getCurrentProfile, getSessionUser } from "@/lib/auth/session";
import { publishIncidentUpdate, publishNewIncident } from "@/lib/realtime/publish";
import { CALAMBA_FALLBACK } from "@/lib/sos/constants";
import {
  DEMO_ACTOR,
  memoryCreateIncident,
  memoryGetIncident,
  memoryListIncidents,
  memoryNotify,
  memoryUpdateStatus,
} from "@/lib/sos/store";
import type {
  CreateSosInput,
  SosActor,
  SosIncident,
  SosIncidentDetail,
  SosStatus,
} from "@/lib/sos/types";
import { isDemoMode, isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getSosActor(): Promise<SosActor | null> {
  const user = await getSessionUser();
  if (user) {
    const profile = await getCurrentProfile();
    return {
      id: user.id,
      role: profile?.role ?? "citizen",
      name: profile?.full_name || user.email || "Citizen",
    };
  }

  if (isDemoMode()) {
    return DEMO_ACTOR;
  }

  return null;
}

function withLabel(input: CreateSosInput): CreateSosInput {
  return {
    ...input,
    location_label:
      input.location_label?.trim() ||
      `${input.lat.toFixed(5)}, ${input.lng.toFixed(5)} · ${CALAMBA_FALLBACK.label}`,
  };
}

export async function createSosIncident(
  input: CreateSosInput,
  actor: SosActor,
): Promise<SosIncidentDetail> {
  const payload = withLabel(input);

  if (!isSupabaseConfigured()) {
    const created = memoryCreateIncident(payload, actor);
    publishNewIncident(created);
    return created;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("sos_incidents")
    .insert({
      reporter_id: actor.id,
      type: payload.type,
      lat: payload.lat,
      lng: payload.lng,
      accuracy_m: payload.accuracy_m ?? null,
      location_label: payload.location_label,
      notes: payload.notes ?? null,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Could not create SOS incident");
  }

  const detail = await getSosIncident(data.id, actor);
  if (!detail) {
    throw new Error("SOS incident was created but could not be loaded");
  }
  publishNewIncident(detail);
  return detail;
}

export async function getSosIncident(
  id: string,
  actor: SosActor,
): Promise<SosIncidentDetail | null> {
  if (!isSupabaseConfigured()) {
    const row = memoryGetIncident(id);
    if (!row) return null;
    if (actor.role === "citizen" && row.reporter_id !== actor.id) return null;
    return row;
  }

  const supabase = await createSupabaseServerClient();
  const { data: incident, error } = await supabase
    .from("sos_incidents")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !incident) return null;
  if (actor.role === "citizen" && incident.reporter_id !== actor.id) return null;

  const [{ data: events }, { data: notifications }] = await Promise.all([
    supabase
      .from("sos_status_events")
      .select("*")
      .eq("incident_id", id)
      .order("created_at", { ascending: true }),
    supabase
      .from("sos_notifications")
      .select("*")
      .eq("incident_id", id)
      .order("created_at", { ascending: true }),
  ]);

  return {
    ...incident,
    events: events ?? [],
    notifications: notifications ?? [],
  };
}

export async function listSosIncidents(actor: SosActor): Promise<SosIncident[]> {
  if (!isSupabaseConfigured()) {
    return memoryListIncidents(actor);
  }

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("sos_incidents")
    .select("*")
    .order("created_at", { ascending: false });

  if (actor.role === "citizen") {
    query = query.eq("reporter_id", actor.id);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function updateSosStatus(
  id: string,
  status: SosStatus,
  actor: SosActor,
): Promise<SosIncidentDetail> {
  if (actor.role === "citizen") {
    throw new Error("Only responders and admins can change SOS status");
  }

  if (!isSupabaseConfigured()) {
    const previous = memoryGetIncident(id);
    const row = memoryUpdateStatus(id, status, actor);
    if (!row) throw new Error("SOS incident not found");
    publishIncidentUpdate(row, previous);
    return row;
  }

  const previous = await getSosIncident(id, actor);
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("sos_incidents")
    .update({
      status,
      assigned_responder_id:
        status === "assigned" ? actor.id : undefined,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);

  const detail = await getSosIncident(id, actor);
  if (!detail) throw new Error("SOS incident not found");
  publishIncidentUpdate(detail, previous);
  return detail;
}

export async function notifySosResponders(
  id: string,
  actor: SosActor,
): Promise<SosIncidentDetail> {
  if (!isSupabaseConfigured()) {
    const row = memoryNotify(id);
    if (!row) throw new Error("SOS incident not found");
    return row;
  }

  const detail = await getSosIncident(id, actor);
  if (!detail) throw new Error("SOS incident not found");
  return detail;
}
