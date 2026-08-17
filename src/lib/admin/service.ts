import { getCurrentProfile, getSessionUser } from "@/lib/auth/session";
import { computeAnalytics, computeMetrics, responseMinutes } from "@/lib/admin/metrics";
import {
  DEMO_ADMIN,
  memoryCreateAnnouncement,
  memoryCreateBroadcast,
  memoryDeleteAnnouncement,
  memoryListAnnouncements,
  memoryListBroadcasts,
  memoryListCitizens,
  memoryListPublishedAnnouncements,
  memoryListReports,
  memorySendBroadcast,
  memoryUpdateAnnouncement,
  memoryUpdateCitizen,
  memoryUpdateReport,
  seedAdminPortal,
} from "@/lib/admin/store";
import type {
  AccountStatus,
  AdminActor,
  AdminAnnouncement,
  AdminBroadcast,
  AdminCitizen,
  AdminIncident,
  AdminReport,
  AdminReportStatus,
  AnalyticsPayload,
  AnnouncementPriority,
  BroadcastAudience,
  BroadcastSeverity,
  OverviewPayload,
  PublishStatus,
} from "@/lib/admin/types";
import type { ResponderKind } from "@/lib/respond/types";
import { publishAnnouncementPosted } from "@/lib/realtime/publish";
import { reporterFor } from "@/lib/respond/store";
import { updateSosStatus } from "@/lib/sos/service";
import { memoryGetIncident, memoryListAllIncidents } from "@/lib/sos/store";
import type { SosIncident, SosStatus, SosStatusEvent } from "@/lib/sos/types";
import { isDemoMode, isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { UserRole } from "@/lib/supabase/types";

export async function getAdminActor(): Promise<AdminActor | null> {
  const user = await getSessionUser();
  if (user) {
    const profile = await getCurrentProfile();
    if (profile?.role !== "admin") return null;
    return {
      id: user.id,
      name: profile.full_name || user.email || "Barangay admin",
      role: "admin",
    };
  }

  if (isDemoMode()) {
    return { id: DEMO_ADMIN.id, name: DEMO_ADMIN.name, role: "admin" };
  }

  return null;
}

export async function listCitizens(): Promise<AdminCitizen[]> {
  if (!isSupabaseConfigured()) {
    return memoryListCitizens();
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("full_name", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapCitizen);
}

export async function updateCitizen(
  id: string,
  patch: {
    role?: UserRole;
    responder_kind?: ResponderKind | null;
    location?: string;
    account_status?: AccountStatus;
  },
): Promise<AdminCitizen> {
  if (!isSupabaseConfigured()) {
    const row = memoryUpdateCitizen(id, patch);
    if (!row) throw new Error("Citizen not found");
    return row;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({
      role: patch.role,
      responder_kind:
        patch.role === "citizen"
          ? null
          : patch.responder_kind,
      location: patch.location,
      account_status: patch.account_status,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Citizen not found");
  return mapCitizen(data);
}

export async function listAdminIncidents(): Promise<AdminIncident[]> {
  if (!isSupabaseConfigured()) {
    seedAdminPortal();
    return memoryListAllIncidents().map((incident) => {
      const detail = memoryGetIncident(incident.id);
      return mapIncident(incident, detail?.events ?? [], reporterFor(incident.reporter_id).name);
    });
  }

  const supabase = await createSupabaseServerClient();
  const { data: incidents, error } = await supabase
    .from("sos_incidents")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  const rows = incidents ?? [];
  const ids = rows.map((row) => row.id);
  const reporterIds = [...new Set(rows.map((row) => row.reporter_id))];

  const [{ data: events }, { data: profiles }] = await Promise.all([
    ids.length
      ? supabase.from("sos_status_events").select("*").in("incident_id", ids)
      : Promise.resolve({ data: [] as SosStatusEvent[] }),
    reporterIds.length
      ? supabase.from("profiles").select("id, full_name").in("id", reporterIds)
      : Promise.resolve({ data: [] as { id: string; full_name: string }[] }),
  ]);

  const eventsByIncident = new Map<string, SosStatusEvent[]>();
  for (const event of events ?? []) {
    const list = eventsByIncident.get(event.incident_id) ?? [];
    list.push(event);
    eventsByIncident.set(event.incident_id, list);
  }
  const names = new Map((profiles ?? []).map((row) => [row.id, row.full_name]));

  return rows.map((incident) =>
    mapIncident(
      incident,
      eventsByIncident.get(incident.id) ?? [],
      names.get(incident.reporter_id) || reporterFor(incident.reporter_id).name,
    ),
  );
}

export async function updateAdminIncident(id: string, status: SosStatus, actor: AdminActor) {
  const detail = await updateSosStatus(id, status, actor);
  return mapIncident(detail, detail.events, reporterFor(detail.reporter_id).name);
}

export async function listAnnouncements(publishedOnly = false): Promise<AdminAnnouncement[]> {
  if (!isSupabaseConfigured()) {
    return publishedOnly ? memoryListPublishedAnnouncements() : memoryListAnnouncements();
  }

  const supabase = await createSupabaseServerClient();
  let query = supabase.from("announcements").select("*").order("created_at", { ascending: false });
  if (publishedOnly) query = query.eq("status", "published");
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createAnnouncement(
  input: {
    title: string;
    body: string;
    source: string;
    priority: AnnouncementPriority;
    status: PublishStatus;
  },
  actor: AdminActor,
) {
  if (!isSupabaseConfigured()) {
    const created = memoryCreateAnnouncement({ ...input, author_id: actor.id });
    publishAnnouncementPosted(created);
    return created;
  }

  const supabase = await createSupabaseServerClient();
  const published = input.status === "published";
  const { data, error } = await supabase
    .from("announcements")
    .insert({
      title: input.title,
      body: input.body,
      source: input.source,
      priority: input.priority,
      status: input.status,
      author_id: actor.id,
      published_at: published ? new Date().toISOString() : null,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Could not create announcement");
  publishAnnouncementPosted(data);
  return data;
}

export async function updateAnnouncement(
  id: string,
  patch: Partial<Pick<AdminAnnouncement, "title" | "body" | "source" | "priority" | "status">>,
) {
  if (!isSupabaseConfigured()) {
    const row = memoryUpdateAnnouncement(id, patch);
    if (!row) throw new Error("Announcement not found");
    publishAnnouncementPosted(row);
    return row;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("announcements")
    .update({
      ...patch,
      published_at:
        patch.status === "published" ? new Date().toISOString() : undefined,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Announcement not found");
  publishAnnouncementPosted(data);
  return data;
}

export async function deleteAnnouncement(id: string) {
  if (!isSupabaseConfigured()) {
    if (!memoryDeleteAnnouncement(id)) throw new Error("Announcement not found");
    return;
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function listBroadcasts(): Promise<AdminBroadcast[]> {
  if (!isSupabaseConfigured()) return memoryListBroadcasts();

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("emergency_broadcasts")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createBroadcast(
  input: {
    title: string;
    body: string;
    severity: BroadcastSeverity;
    audience: BroadcastAudience;
  },
  actor: AdminActor,
) {
  if (!isSupabaseConfigured()) {
    return memoryCreateBroadcast({ ...input, author_id: actor.id });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("emergency_broadcasts")
    .insert({
      title: input.title,
      body: input.body,
      severity: input.severity,
      audience: input.audience,
      author_id: actor.id,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Could not create broadcast");
  return data;
}

export async function sendBroadcast(id: string): Promise<AdminBroadcast> {
  if (!isSupabaseConfigured()) {
    const row = memorySendBroadcast(id);
    if (!row) throw new Error("Broadcast not found");
    return row;
  }

  const supabase = await createSupabaseServerClient();
  const { data: current, error: loadError } = await supabase
    .from("emergency_broadcasts")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (loadError || !current) throw new Error(loadError?.message ?? "Broadcast not found");

  const citizens = await listCitizens();
  const reach =
    current.audience === "citizens"
      ? citizens.filter((row) => row.role === "citizen" && row.account_status === "active").length
      : current.audience === "responders"
        ? citizens.filter((row) => row.role === "responder" && row.account_status === "active").length
        : citizens.filter((row) => row.account_status === "active").length;

  const { data, error } = await supabase
    .from("emergency_broadcasts")
    .update({
      status: "sent",
      sent_at: new Date().toISOString(),
      reach_count: reach,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Could not send broadcast");
  return data;
}

export async function listReports(): Promise<AdminReport[]> {
  if (!isSupabaseConfigured()) return memoryListReports();

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("citizen_reports")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function updateReport(id: string, status: AdminReportStatus): Promise<AdminReport> {
  if (!isSupabaseConfigured()) {
    const row = memoryUpdateReport(id, { status });
    if (!row) throw new Error("Report not found");
    return row;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("citizen_reports")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Report not found");
  return data;
}

export async function getOverview(): Promise<OverviewPayload> {
  const [incidents, citizens, reports, broadcasts, announcements] = await Promise.all([
    listAdminIncidents(),
    listCitizens(),
    listReports(),
    listBroadcasts(),
    listAnnouncements(),
  ]);

  return {
    metrics: computeMetrics(incidents, citizens, reports, broadcasts),
    incidents: incidents.slice(0, 6),
    broadcasts: broadcasts.slice(0, 4),
    reports: reports.slice(0, 4),
    announcements: announcements.filter((row) => row.status === "published").slice(0, 3),
  };
}

export async function getAnalytics(): Promise<AnalyticsPayload> {
  const [incidents, citizens, reports, broadcasts] = await Promise.all([
    listAdminIncidents(),
    listCitizens(),
    listReports(),
    listBroadcasts(),
  ]);
  return computeAnalytics(
    incidents,
    reports,
    computeMetrics(incidents, citizens, reports, broadcasts),
  );
}

function mapCitizen(row: {
  id: string;
  full_name: string;
  mobile_number: string | null;
  location: string;
  role: UserRole;
  responder_kind: ResponderKind | null;
  account_status?: AccountStatus | null;
  created_at: string;
}): AdminCitizen {
  return {
    id: row.id,
    full_name: row.full_name,
    mobile_number: row.mobile_number,
    location: row.location,
    role: row.role,
    responder_kind: row.responder_kind,
    account_status: row.account_status ?? "active",
    created_at: row.created_at,
  };
}

function mapIncident(
  incident: SosIncident,
  events: SosStatusEvent[],
  reporterName: string,
): AdminIncident {
  return {
    id: incident.id,
    type: incident.type,
    status: incident.status,
    title: incident.notes || `${incident.type} emergency`,
    location: incident.location_label || "Calamba City",
    lat: incident.lat,
    lng: incident.lng,
    reporter_name: reporterName,
    assigned_responder_id: incident.assigned_responder_id,
    created_at: incident.created_at,
    updated_at: incident.updated_at,
    response_minutes: responseMinutes(events),
  };
}
