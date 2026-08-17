import { NextResponse } from "next/server";

import { fail, requireAdmin } from "@/lib/admin/http";
import { getOverview } from "@/lib/admin/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const overview = await getOverview();
    return NextResponse.json({ overview, actor: auth.actor });
  } catch (error) {
    return fail(error, "Failed to load dashboard");
  }
}
