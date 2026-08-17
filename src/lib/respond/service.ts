import { getCurrentProfile, getSessionUser } from "@/lib/auth/session";
import { isStaff } from "@/lib/auth/roles";
import { severityForType } from "@/lib/respond/constants";
import {
  DEMO_RESPONDER,
  memoryAccept,
  memoryListActiveForResponder,
  memoryNavigate,
  memoryReject,
  memoryResolve,
  reporterFor,
  toResponderIncident,
} from "@/lib/respond/store";
import type {
  DispatchAction,
  ReporterInfo,
  RespondActor,
  ResponderIncident,
  SosResponse,
} from "@/lib/respond/types";
import { getSosIncident, updateSosStatus } from "@/lib/sos/service";
import type { SosIncident } from "@/lib/sos/types";
import { isDemoMode, isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getRespondActor(): Promise<RespondActor | null> {
  const user = await getSessionUser();
  if (user) {
    const profile = await getCurrentProfile();
    if (!profile || !isStaff(profile.role)) return null;
    return {
      id: user.id,
      role: profile.role === "admin" ? "admin" : "responder",
      name: profile.full_name || user.email || "Responder",
      responderKind: profile.responder_kind,
    };
  }

  if (isDemoMode()) {
    return {
      id: DEMO_RESPONDER.id,
      role: "responder",
      name: DEMO_RESPONDER.name,
      responderKind: null,
    };
  }

  return null;
}

export async function listActiveIncidents(
  actor: RespondActor,
): Promise<ResponderIncident[]> {
  if (!isSupabaseConfigured()) {
    return memoryListActiveForResponder(actor);
  }

  const supabase = await createSupabaseServerClient();
  const { data: incidents, error } = await supabase
    .from("sos_incidents")
    .select("*")
    .neq("status", "resolved")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  const rows = incidents ?? [];
  const reporterIds = [...new Set(rows.map((row) => row.reporter_id))];

  const { data: responses } = await supabase
    .from("sos_responses")
    .select("*")
    .eq("responder_id", actor.id);

  let reporterRows: { id: string; full_name: string; mobile_number: string | null }[] =
    [];
  if (reporterIds.length > 0) {
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, mobile_number")
      .in("id", reporterIds);
    reporterRows = data ?? [];
  }

  const reporterMap = new Map(
    reporterRows.map((profile) => [
      profile.id,
      {
        id: profile.id,
        name: profile.full_name || "Citizen reporter",
        mobile: profile.mobile_number,
      } satisfies ReporterInfo,
    ]),
  );
  const mine = new Map(
    (responses ?? []).map((row) => [row.incident_id, row.action]),
  );

  return rows
    .map((incident) =>
      mapIncident(
        incident,
        reporterMap.get(incident.reporter_id) ?? reporterFor(incident.reporter_id),
        mine.get(incident.id) ?? null,
      ),
    )
    .filter((incident) => incident.myAction !== "rejected");
}

export async function dispatchIncident(
  id: string,
  action: DispatchAction,
  actor: RespondActor,
): Promise<ResponderIncident> {
  if (!isSupabaseConfigured()) {
    return memoryDispatch(id, action, actor);
  }

  const current = await getSosIncident(id, actor);
  if (!current) throw new Error("Incident not found");

  if (action === "reject") {
    await upsertResponse(id, actor.id, "rejected");
    return mapIncident(
      current,
      reporterFor(current.reporter_id),
      "rejected",
    );
  }

  if (action === "accept") {
    await upsertResponse(id, actor.id, "accepted");
    if (current.status === "reported") {
      await updateSosStatus(id, "assigned", actor);
    }
  }

  if (action === "resolve") {
    await upsertResponse(id, actor.id, "accepted");
    await updateSosStatus(id, "resolved", actor);
  }

  if (action === "navigate") {
    const supabase = await createSupabaseServerClient();
    const { data: mine } = await supabase
      .from("sos_responses")
      .select("action")
      .eq("incident_id", id)
      .eq("responder_id", actor.id)
      .maybeSingle();
    const accepted =
      mine?.action === "accepted" || current.assigned_responder_id === actor.id;
    if (
      accepted &&
      (current.status === "reported" || current.status === "assigned")
    ) {
      await updateSosStatus(id, "en_route", actor);
    }
  }

  const detail = await getSosIncident(id, actor);
  if (!detail) throw new Error("Incident not found");

  const supabase = await createSupabaseServerClient();
  const [{ data: profile }, { data: response }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, mobile_number")
      .eq("id", detail.reporter_id)
      .maybeSingle(),
    supabase
      .from("sos_responses")
      .select("*")
      .eq("incident_id", id)
      .eq("responder_id", actor.id)
      .maybeSingle(),
  ]);

  return mapIncident(
    detail,
    profile
      ? {
          id: profile.id,
          name: profile.full_name || "Citizen reporter",
          mobile: profile.mobile_number,
        }
      : reporterFor(detail.reporter_id),
    response?.action ?? null,
  );
}

function memoryDispatch(
  id: string,
  action: DispatchAction,
  actor: RespondActor,
): ResponderIncident {
  const updated =
    action === "accept"
      ? memoryAccept(id, actor)
      : action === "reject"
        ? memoryReject(id, actor)
        : action === "resolve"
          ? memoryResolve(id, actor)
          : memoryNavigate(id, actor);

  if (!updated) throw new Error("Incident not found");
  return toResponderIncident(updated, actor.id);
}

async function upsertResponse(
  incidentId: string,
  responderId: string,
  action: SosResponse["action"],
) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("sos_responses").upsert(
    {
      incident_id: incidentId,
      responder_id: responderId,
      action,
    },
    { onConflict: "incident_id,responder_id" },
  );
  if (error) throw new Error(error.message);
}

function mapIncident(
  incident: SosIncident,
  reporter: ReporterInfo,
  myAction: ResponderIncident["myAction"],
): ResponderIncident {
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
    reporter,
    myAction,
  };
}
