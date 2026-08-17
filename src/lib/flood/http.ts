import { NextResponse } from "next/server";

import { getFloodActor } from "@/lib/flood/service";
import type { FloodActor } from "@/lib/flood/types";

export async function requireFloodActor(): Promise<
  { actor: FloodActor; error: null } | { actor: null; error: NextResponse }
> {
  const actor = await getFloodActor();
  if (!actor) {
    return {
      actor: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { actor, error: null };
}

export function fail(error: unknown, fallback: string, status = 500) {
  const message = error instanceof Error ? error.message : fallback;
  const code = message.includes("not found")
    ? 404
    : message.includes("cannot confirm") || message.includes("Only responders")
      ? 403
      : status;
  return NextResponse.json({ error: message }, { status: code });
}
