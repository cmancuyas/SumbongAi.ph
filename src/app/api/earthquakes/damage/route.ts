import { NextResponse } from "next/server";

import { fail, requireQuakeActor } from "@/lib/quake/http";
import { listDamageReports } from "@/lib/quake/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireQuakeActor();
  if (auth.error) return auth.error;

  try {
    const reports = await listDamageReports();
    return NextResponse.json({ reports });
  } catch (error) {
    return fail(error, "Failed to list damage reports");
  }
}
