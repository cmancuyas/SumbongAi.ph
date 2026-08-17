import { NextResponse } from "next/server";

import { fail, requireQuakeActor } from "@/lib/quake/http";
import { getEarthquakeAnalytics } from "@/lib/quake/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireQuakeActor();
  if (auth.error) return auth.error;

  try {
    const analytics = await getEarthquakeAnalytics();
    return NextResponse.json({ analytics });
  } catch (error) {
    return fail(error, "Failed to load earthquake analytics");
  }
}
