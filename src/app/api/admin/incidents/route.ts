import { NextResponse } from "next/server";

import { fail, requireAdmin } from "@/lib/admin/http";
import { listAdminIncidents } from "@/lib/admin/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const incidents = await listAdminIncidents();
    return NextResponse.json({ incidents });
  } catch (error) {
    return fail(error, "Failed to load incidents");
  }
}
