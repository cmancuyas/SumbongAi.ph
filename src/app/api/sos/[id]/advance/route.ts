import { NextResponse } from "next/server";

import { nextSosStatus } from "@/lib/sos/constants";
import { getSosActor, getSosIncident, updateSosStatus } from "@/lib/sos/service";
import { isDemoMode } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const actor = await getSosActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const current = await getSosIncident(id, actor);
  if (!current) {
    return NextResponse.json({ error: "SOS incident not found" }, { status: 404 });
  }

  const next = nextSosStatus(current.status);
  if (!next) {
    return NextResponse.json({ incident: current });
  }

  const canAdvance = actor.role !== "citizen" || isDemoMode();
  if (!canAdvance) {
    return NextResponse.json(
      { error: "Only responders and admins can advance SOS status" },
      { status: 403 },
    );
  }

  const updater =
    actor.role === "citizen"
      ? { id: "demo-responder-1", role: "responder" as const, name: "Demo Unit" }
      : actor;

  try {
    const incident = await updateSosStatus(id, next, updater);
    return NextResponse.json({ incident });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to advance SOS" },
      { status: 500 },
    );
  }
}
