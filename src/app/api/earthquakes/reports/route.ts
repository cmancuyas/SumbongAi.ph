import { NextResponse } from "next/server";

import { fail, requireQuakeActor } from "@/lib/quake/http";
import { isDamageLevel, isFeltIntensity } from "@/lib/quake/constants";
import { createFeltReport, listFeltReports } from "@/lib/quake/service";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireQuakeActor();
  if (auth.error) return auth.error;

  try {
    const reports = await listFeltReports();
    return NextResponse.json({ reports });
  } catch (error) {
    return fail(error, "Failed to list felt reports");
  }
}

export async function POST(request: Request) {
  const auth = await requireQuakeActor();
  if (auth.error) return auth.error;

  if (!rateLimit(`quake:${auth.actor.id}`, 8, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many earthquake reports. Wait a few minutes and try again." },
      { status: 429 },
    );
  }

  const body = (await request.json()) as Record<string, unknown>;
  const intensity = String(body.intensity ?? "");
  const lat = Number(body.lat);
  const lng = Number(body.lng);
  const damageRaw = body.damage ? String(body.damage) : "";
  const damage = damageRaw ? (isDamageLevel(damageRaw) ? damageRaw : null) : null;

  if (!isFeltIntensity(intensity) || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { error: "Intensity and GPS coordinates are required" },
      { status: 400 },
    );
  }
  if (damageRaw && !damage) {
    return NextResponse.json({ error: "Valid damage level is required" }, { status: 400 });
  }

  try {
    const created = await createFeltReport(
      {
        intensity,
        description: String(body.description ?? ""),
        lat,
        lng,
        accuracy_m: body.accuracy_m == null ? null : Number(body.accuracy_m),
        location_label: body.location_label ? String(body.location_label) : null,
        earthquake_id: body.earthquake_id ? String(body.earthquake_id) : null,
        damage,
      },
      auth.actor,
    );
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return fail(error, "Failed to file earthquake report");
  }
}
