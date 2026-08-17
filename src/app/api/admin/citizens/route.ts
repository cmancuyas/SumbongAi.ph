import { NextResponse } from "next/server";

import { fail, requireAdmin } from "@/lib/admin/http";
import { listCitizens } from "@/lib/admin/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const citizens = await listCitizens();
    return NextResponse.json({ citizens });
  } catch (error) {
    return fail(error, "Failed to load citizens");
  }
}
