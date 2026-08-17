import { NextResponse } from "next/server";

import { getMarketActor } from "@/lib/market/service";
import type { MarketActor } from "@/lib/market/types";

export async function requireMarketActor(): Promise<
  { actor: MarketActor; error: null } | { actor: null; error: NextResponse }
> {
  const actor = await getMarketActor();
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
  const code =
    message.includes("not found") ? 404 : message.includes("yourself") ? 400 : status;
  return NextResponse.json({ error: message }, { status: code });
}
