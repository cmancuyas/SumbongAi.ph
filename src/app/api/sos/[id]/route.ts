import { NextResponse } from "next/server";

import { getSosActor, getSosIncident } from "@/lib/sos/service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const actor = await getSosActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const incident = await getSosIncident(id, actor);

  if (!incident) {
    return NextResponse.json({ error: "SOS incident not found" }, { status: 404 });
  }

  return NextResponse.json({ incident });
}
