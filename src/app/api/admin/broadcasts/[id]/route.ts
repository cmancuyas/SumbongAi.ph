import { NextResponse } from "next/server";

import { fail, requireAdmin } from "@/lib/admin/http";
import { sendBroadcast } from "@/lib/admin/service";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  try {
    const broadcast = await sendBroadcast(id);
    return NextResponse.json({ broadcast });
  } catch (error) {
    return fail(error, "Failed to send broadcast");
  }
}
