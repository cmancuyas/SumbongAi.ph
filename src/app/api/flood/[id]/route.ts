import { NextResponse } from "next/server";

import { fail, requireFloodActor } from "@/lib/flood/http";
import { isFloodStatus } from "@/lib/flood/constants";
import { getFloodReport, updateFloodStatus } from "@/lib/flood/service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireFloodActor();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  try {
    const report = await getFloodReport(id, auth.actor);
    if (!report) {
      return NextResponse.json({ error: "Flood report not found" }, { status: 404 });
    }
    return NextResponse.json({ report });
  } catch (error) {
    return fail(error, "Failed to load flood report");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireFloodActor();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = (await request.json()) as Record<string, unknown>;
  const status = String(body.status ?? "");
  if (!isFloodStatus(status)) {
    return NextResponse.json({ error: "Valid flood status is required" }, { status: 400 });
  }

  try {
    const report = await updateFloodStatus(id, status, auth.actor);
    return NextResponse.json({ report });
  } catch (error) {
    return fail(error, "Failed to update flood status");
  }
}
