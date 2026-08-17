import { NextResponse } from "next/server";

import { isSosStatus } from "@/lib/sos/constants";
import { getSosActor, updateSosStatus } from "@/lib/sos/service";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const actor = await getSosActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as { status?: string };
  const status = String(body.status ?? "");

  if (!isSosStatus(status)) {
    return NextResponse.json({ error: "Invalid SOS status" }, { status: 400 });
  }

  try {
    const incident = await updateSosStatus(id, status, actor);
    return NextResponse.json({ incident });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update status";
    const statusCode = message.includes("Only responders") ? 403 : 500;
    return NextResponse.json({ error: message }, { status: statusCode });
  }
}
