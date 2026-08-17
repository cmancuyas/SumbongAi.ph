import { NextResponse } from "next/server";

import { fail, requireFloodActor } from "@/lib/flood/http";
import { isFloodLevel } from "@/lib/flood/constants";
import { createFloodReport, listFloodReports } from "@/lib/flood/service";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireFloodActor();
  if (auth.error) return auth.error;

  try {
    const reports = await listFloodReports();
    return NextResponse.json({ reports });
  } catch (error) {
    return fail(error, "Failed to list flood reports");
  }
}

export async function POST(request: Request) {
  const auth = await requireFloodActor();
  if (auth.error) return auth.error;

  if (!rateLimit(`flood:${auth.actor.id}`, 8, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many flood reports. Wait a few minutes and try again." },
      { status: 429 },
    );
  }

  const body = (await request.json()) as Record<string, unknown>;
  const level = String(body.level ?? "");
  const lat = Number(body.lat);
  const lng = Number(body.lng);
  const description = String(body.description ?? "");
  const photoUrls = Array.isArray(body.photo_urls)
    ? body.photo_urls.map((url) => String(url)).filter(Boolean)
    : [];

  if (!isFloodLevel(level) || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { error: "Flood level and GPS coordinates are required" },
      { status: 400 },
    );
  }

  try {
    const report = await createFloodReport(
      {
        level,
        description,
        lat,
        lng,
        accuracy_m: body.accuracy_m == null ? null : Number(body.accuracy_m),
        location_label: body.location_label ? String(body.location_label) : null,
        photo_urls: photoUrls,
      },
      auth.actor,
    );
    return NextResponse.json({ report }, { status: 201 });
  } catch (error) {
    return fail(error, "Failed to file flood report");
  }
}
