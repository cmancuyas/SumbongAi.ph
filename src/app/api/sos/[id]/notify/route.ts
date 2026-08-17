import { NextResponse } from "next/server";

import { getSosActor, notifySosResponders } from "@/lib/sos/service";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const actor = await getSosActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const incident = await notifySosResponders(id, actor);
    return NextResponse.json({
      incident,
      notified_count: incident.notified_count,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to notify responders" },
      { status: 500 },
    );
  }
}
