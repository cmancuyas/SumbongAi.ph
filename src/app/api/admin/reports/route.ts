import { NextResponse } from "next/server";

import { fail, requireAdmin } from "@/lib/admin/http";
import { listReports } from "@/lib/admin/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const reports = await listReports();
    return NextResponse.json({ reports });
  } catch (error) {
    return fail(error, "Failed to load reports");
  }
}
