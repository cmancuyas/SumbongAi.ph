import { NextResponse } from "next/server";

import { fail, requireAdmin } from "@/lib/admin/http";
import { updateAdminIncident } from "@/lib/admin/service";
import { isSosStatus } from "@/lib/sos/constants";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as { status?: string } | null;
  const status = String(body?.status ?? "");
  if (!isSosStatus(status)) {
    return NextResponse.json({ error: "Invalid incident status" }, { status: 400 });
  }

  try {
    const incident = await updateAdminIncident(id, status, auth.actor);
    return NextResponse.json({ incident });
  } catch (error) {
    return fail(error, "Failed to update incident");
  }
}
