import { NextResponse } from "next/server";

import { fail, requireFloodActor } from "@/lib/flood/http";
import { confirmFloodReport } from "@/lib/flood/service";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireFloodActor();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  try {
    const report = await confirmFloodReport(id, auth.actor);
    return NextResponse.json({ report });
  } catch (error) {
    return fail(error, "Failed to confirm flood report");
  }
}
