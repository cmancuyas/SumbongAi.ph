import { NextResponse } from "next/server";

import { dispatchIncident, getRespondActor } from "@/lib/respond/service";
import type { DispatchAction } from "@/lib/respond/types";

export const dynamic = "force-dynamic";

const ACTIONS: DispatchAction[] = ["accept", "reject", "resolve", "navigate"];

function isDispatchAction(value: string): value is DispatchAction {
  return ACTIONS.includes(value as DispatchAction);
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const actor = await getRespondActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as
    | { action?: string }
    | null;
  const action = String(body?.action ?? "");

  if (!isDispatchAction(action)) {
    return NextResponse.json({ error: "Invalid dispatch action" }, { status: 400 });
  }

  try {
    const incident = await dispatchIncident(id, action, actor);
    return NextResponse.json({ incident });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update incident";
    const status = message.includes("not found") ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
