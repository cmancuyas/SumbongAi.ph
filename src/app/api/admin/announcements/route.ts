import { NextResponse } from "next/server";

import { fail, requireAdmin } from "@/lib/admin/http";
import { createAnnouncement, listAnnouncements } from "@/lib/admin/service";
import {
  isAnnouncementPriority,
  isPublishStatus,
} from "@/lib/admin/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const announcements = await listAnnouncements();
    return NextResponse.json({ announcements });
  } catch (error) {
    return fail(error, "Failed to load announcements");
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const title = String(body?.title ?? "").trim();
  const content = String(body?.body ?? "").trim();
  const source = String(body?.source ?? "Barangay Hall").trim() || "Barangay Hall";
  const priority = String(body?.priority ?? "normal");
  const status = String(body?.status ?? "published");

  if (!title || !content) {
    return NextResponse.json({ error: "Title and body are required" }, { status: 400 });
  }
  if (!isAnnouncementPriority(priority) || !isPublishStatus(status)) {
    return NextResponse.json({ error: "Invalid announcement fields" }, { status: 400 });
  }

  try {
    const announcement = await createAnnouncement(
      { title, body: content, source, priority, status },
      auth.actor,
    );
    return NextResponse.json({ announcement }, { status: 201 });
  } catch (error) {
    return fail(error, "Failed to create announcement");
  }
}
