import { NextResponse } from "next/server";

import { fail, requireAdmin } from "@/lib/admin/http";
import { getAnalytics } from "@/lib/admin/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const analytics = await getAnalytics();
    return NextResponse.json({ analytics });
  } catch (error) {
    return fail(error, "Failed to load analytics");
  }
}
