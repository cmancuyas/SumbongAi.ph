import { NextResponse } from "next/server";

import { fail, requireQuakeActor } from "@/lib/quake/http";
import { getEarthquake } from "@/lib/quake/service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireQuakeActor();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  try {
    const earthquake = await getEarthquake(id);
    if (!earthquake) {
      return NextResponse.json({ error: "Earthquake not found" }, { status: 404 });
    }
    return NextResponse.json({ earthquake });
  } catch (error) {
    return fail(error, "Failed to load earthquake");
  }
}
