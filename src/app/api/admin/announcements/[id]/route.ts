import { NextResponse } from "next/server";

import { fail, requireAdmin } from "@/lib/admin/http";
import { deleteAnnouncement, updateAnnouncement } from "@/lib/admin/service";
import {
  isAnnouncementPriority,
  isPublishStatus,
} from "@/lib/admin/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const priority = body.priority == null ? undefined : String(body.priority);
  const status = body.status == null ? undefined : String(body.status);
  if (priority && !isAnnouncementPriority(priority)) {
    return NextResponse.json({ error: "Invalid priority" }, { status: 400 });
  }
  if (status && !isPublishStatus(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  try {
    const announcement = await updateAnnouncement(id, {
      title: body.title ? String(body.title) : undefined,
      body: body.body ? String(body.body) : undefined,
      source: body.source ? String(body.source) : undefined,
      priority: priority && isAnnouncementPriority(priority) ? priority : undefined,
      status: status && isPublishStatus(status) ? status : undefined,
    });
    return NextResponse.json({ announcement });
  } catch (error) {
    return fail(error, "Failed to update announcement");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  try {
    await deleteAnnouncement(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return fail(error, "Failed to delete announcement");
  }
}
