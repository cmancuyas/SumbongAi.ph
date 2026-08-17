import { NextResponse } from "next/server";

import { getQuakeActor } from "@/lib/quake/service";
import type { EarthquakeActor } from "@/lib/quake/types";

export async function requireQuakeActor(): Promise<
  { actor: EarthquakeActor; error: null } | { actor: null; error: NextResponse }
> {
  const actor = await getQuakeActor();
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
  const code = message.includes("not found") ? 404 : status;
  return NextResponse.json({ error: message }, { status: code });
}
