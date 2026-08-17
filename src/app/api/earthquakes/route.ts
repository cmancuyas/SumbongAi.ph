import { NextResponse } from "next/server";

import { fail, requireQuakeActor } from "@/lib/quake/http";
import { getEarthquakeFeed, listEarthquakes, syncOfficialEarthquakes } from "@/lib/quake/service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireQuakeActor();
  if (auth.error) return auth.error;

  const url = new URL(request.url);
  const full = url.searchParams.get("feed") === "1";

  try {
    if (full) {
      const feed = await getEarthquakeFeed();
      return NextResponse.json(feed);
    }
    await syncOfficialEarthquakes().catch(() => null);
    const earthquakes = await listEarthquakes();
    return NextResponse.json({ earthquakes });
  } catch (error) {
    return fail(error, "Failed to load earthquakes");
  }
}
