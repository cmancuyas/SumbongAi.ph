import { NextResponse } from "next/server";

import { getRespondActor, listActiveIncidents } from "@/lib/respond/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const actor = await getRespondActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const incidents = await listActiveIncidents(actor);
    return NextResponse.json({ incidents, actor });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to load active incidents",
      },
      { status: 500 },
    );
  }
}
