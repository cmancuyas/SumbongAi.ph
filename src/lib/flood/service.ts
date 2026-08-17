import { getCurrentProfile, getSessionUser } from "@/lib/auth/session";
import { CALAMBA_FALLBACK, MAX_FLOOD_PHOTOS } from "@/lib/flood/constants";
import {
  DEMO_FLOOD_ACTOR,
  memoryConfirmFloodReport,
  memoryCreateFloodReport,
  memoryGetFloodMedia,
  memoryGetFloodReport,
  memoryListFloodReports,
  memorySaveFloodMedia,
  memoryUpdateFloodStatus,
} from "@/lib/flood/store";
import type {
  CreateFloodInput,
  FloodActor,
  FloodPhoto,
  FloodReport,
  FloodReportDetail,
  FloodReportStatus,
} from "@/lib/flood/types";
import {
  publishFloodConfirmed,
  publishFloodNew,
  publishFloodUpdate,
} from "@/lib/realtime/publish";
import { isDemoMode, isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getFloodActor(): Promise<FloodActor | null> {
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
    return DEMO_FLOOD_ACTOR;
  }

  return null;
}

function withLabel(input: CreateFloodInput): CreateFloodInput {
  return {
    ...input,
    description: input.description.trim(),
    location_label:
      input.location_label?.trim() ||
      `${input.lat.toFixed(5)}, ${input.lng.toFixed(5)} · ${CALAMBA_FALLBACK.label}`,
    photo_urls: (input.photo_urls ?? []).filter(Boolean).slice(0, MAX_FLOOD_PHOTOS),
  };
}

function isStaff(actor: FloodActor) {
  return actor.role === "responder" || actor.role === "admin";
}

export async function listFloodReports(): Promise<FloodReport[]> {
  if (!isSupabaseConfigured()) {
    return memoryListFloodReports();
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("flood_reports")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getFloodReport(
  id: string,
  actor: FloodActor,
): Promise<FloodReportDetail | null> {
  if (!isSupabaseConfigured()) {
    return memoryGetFloodReport(id, actor.id);
  }

  const supabase = await createSupabaseServerClient();
  const { data: report, error } = await supabase
    .from("flood_reports")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !report) return null;

  const [{ data: photos }, { data: mine }] = await Promise.all([
    supabase
      .from("flood_photos")
      .select("*")
      .eq("report_id", id)
      .order("sort_order", { ascending: true }),
    supabase
      .from("flood_confirmations")
      .select("id")
      .eq("report_id", id)
      .eq("user_id", actor.id)
      .maybeSingle(),
  ]);

  return {
    ...report,
    photos: (photos ?? []) as FloodPhoto[],
    confirmed_by_me: Boolean(mine),
    is_own_report: report.reporter_id === actor.id,
  };
}

export async function createFloodReport(
  input: CreateFloodInput,
  actor: FloodActor,
): Promise<FloodReportDetail> {
  const payload = withLabel(input);
  if (payload.description.length < 8) {
    throw new Error("Add a short description of the flood");
  }

  if (!isSupabaseConfigured()) {
    const created = memoryCreateFloodReport(payload, actor);
    publishFloodNew(created);
    return created;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("flood_reports")
    .insert({
      reporter_id: actor.id,
      level: payload.level,
      description: payload.description,
      lat: payload.lat,
      lng: payload.lng,
      accuracy_m: payload.accuracy_m ?? null,
      location_label: payload.location_label,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Could not file flood report");
  }

  if (payload.photo_urls?.length) {
    const rows = payload.photo_urls.map((url, index) => ({
      report_id: data.id,
      reporter_id: actor.id,
      storage_path: url,
      public_url: url,
      sort_order: index,
    }));
    const { error: photoError } = await supabase.from("flood_photos").insert(rows);
    if (photoError) throw new Error(photoError.message);
  }

  const detail = await getFloodReport(data.id, actor);
  if (!detail) throw new Error("Flood report was created but could not be loaded");
  publishFloodNew(detail);
  return detail;
}

export async function confirmFloodReport(
  id: string,
  actor: FloodActor,
): Promise<FloodReportDetail> {
  if (!isSupabaseConfigured()) {
    const previous = memoryGetFloodReport(id, actor.id);
    const detail = memoryConfirmFloodReport(id, actor);
    if (!previous?.confirmed_by_me && detail.confirmed_by_me) {
      publishFloodConfirmed(detail);
    }
    return detail;
  }

  const existing = await getFloodReport(id, actor);
  if (!existing) throw new Error("Flood report not found");
  if (existing.is_own_report) {
    throw new Error("You cannot confirm your own flood report");
  }
  if (existing.confirmed_by_me) return existing;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("flood_confirmations").insert({
    report_id: id,
    user_id: actor.id,
  });
  if (error) throw new Error(error.message);

  const detail = await getFloodReport(id, actor);
  if (!detail) throw new Error("Flood report not found");
  publishFloodConfirmed(detail);
  return detail;
}

export async function updateFloodStatus(
  id: string,
  status: FloodReportStatus,
  actor: FloodActor,
): Promise<FloodReportDetail> {
  if (!isStaff(actor)) {
    throw new Error("Only responders and admins can update flood status");
  }

  if (!isSupabaseConfigured()) {
    const previous = memoryGetFloodReport(id, actor.id);
    const row = memoryUpdateFloodStatus(id, status, actor.id);
    if (!row) throw new Error("Flood report not found");
    publishFloodUpdate(row, previous);
    return row;
  }

  const previous = await getFloodReport(id, actor);
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("flood_reports").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);

  const detail = await getFloodReport(id, actor);
  if (!detail) throw new Error("Flood report not found");
  publishFloodUpdate(detail, previous);
  return detail;
}

export async function saveFloodUpload(file: File) {
  const mime = file.type || "image/jpeg";
  if (!mime.startsWith("image/")) {
    throw new Error("Only images can be uploaded");
  }
  if (file.size > 2_500_000) {
    throw new Error("Image must be under 2.5 MB");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());

  if (!isSupabaseConfigured()) {
    return { url: memorySaveFloodMedia(mime, bytes) };
  }

  const supabase = await createSupabaseServerClient();
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");
  const path = `${user.id}/${crypto.randomUUID()}`;
  const { error } = await supabase.storage.from("flood-photos").upload(path, bytes, {
    contentType: mime,
    upsert: false,
  });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from("flood-photos").getPublicUrl(path);
  return { url: data.publicUrl, path };
}

export function getFloodMedia(id: string) {
  return memoryGetFloodMedia(id);
}
