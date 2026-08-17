import { NextResponse } from "next/server";

import { fail, requireAdmin } from "@/lib/admin/http";
import { createBroadcast, listBroadcasts } from "@/lib/admin/service";
import { isBroadcastAudience, isBroadcastSeverity } from "@/lib/admin/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const broadcasts = await listBroadcasts();
    return NextResponse.json({ broadcasts });
  } catch (error) {
    return fail(error, "Failed to load broadcasts");
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const title = String(body?.title ?? "").trim();
  const content = String(body?.body ?? "").trim();
  const severity = String(body?.severity ?? "warning");
  const audience = String(body?.audience ?? "all");

  if (!title || !content) {
    return NextResponse.json({ error: "Title and message are required" }, { status: 400 });
  }
  if (!isBroadcastSeverity(severity) || !isBroadcastAudience(audience)) {
    return NextResponse.json({ error: "Invalid broadcast fields" }, { status: 400 });
  }

  try {
    const broadcast = await createBroadcast(
      { title, body: content, severity, audience },
      auth.actor,
    );
    return NextResponse.json({ broadcast }, { status: 201 });
  } catch (error) {
    return fail(error, "Failed to create broadcast");
  }
}
