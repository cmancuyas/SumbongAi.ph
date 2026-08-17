import { NextResponse } from "next/server";

import { createSosIncident, getSosActor, listSosIncidents } from "@/lib/sos/service";
import { isSosType } from "@/lib/sos/constants";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET() {
  const actor = await getSosActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const incidents = await listSosIncidents(actor);
    return NextResponse.json({ incidents });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to list SOS incidents" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const actor = await getSosActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!rateLimit(`sos:${actor.id}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many SOS reports. Wait a few minutes and try again." },
      { status: 429 },
    );
  }

  const body = (await request.json()) as Record<string, unknown>;
  const type = String(body.type ?? "");
  const lat = Number(body.lat);
  const lng = Number(body.lng);

  if (!isSosType(type) || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { error: "Valid emergency type and GPS coordinates are required" },
      { status: 400 },
    );
  }

  try {
    const incident = await createSosIncident(
      {
        type,
        lat,
        lng,
        accuracy_m: body.accuracy_m == null ? null : Number(body.accuracy_m),
        location_label: body.location_label ? String(body.location_label) : null,
        notes: body.notes ? String(body.notes) : null,
      },
      actor,
    );
    return NextResponse.json({ incident }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create SOS incident" },
      { status: 500 },
    );
  }
}
