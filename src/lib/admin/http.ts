import { NextResponse } from "next/server";

import { getAdminActor } from "@/lib/admin/service";
import type { AdminActor } from "@/lib/admin/types";

export async function requireAdmin(): Promise<
  { actor: AdminActor; error: null } | { actor: null; error: NextResponse }
> {
  const actor = await getAdminActor();
  if (!actor) {
    return {
      actor: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { actor, error: null };
}

export function fail(error: unknown, fallback: string, status = 500) {
  return NextResponse.json(
    { error: error instanceof Error ? error.message : fallback },
    { status },
  );
}
