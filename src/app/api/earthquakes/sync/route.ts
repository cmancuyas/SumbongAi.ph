import { NextResponse } from "next/server";

import { fail, requireQuakeActor } from "@/lib/quake/http";
import { syncOfficialEarthquakes } from "@/lib/quake/service";

export const dynamic = "force-dynamic";

export async function POST() {
  const auth = await requireQuakeActor();
  if (auth.error) return auth.error;

  try {
    const result = await syncOfficialEarthquakes(true);
    return NextResponse.json({
      created: result.created.length,
      earthquakes: result.created,
      sources: result.sources,
    });
  } catch (error) {
    return fail(error, "Failed to sync official earthquake feeds");
  }
}
