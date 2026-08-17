import { NextResponse } from "next/server";

import { fail, requireAdmin } from "@/lib/admin/http";
import { updateReport } from "@/lib/admin/service";
import { isAdminReportStatus } from "@/lib/admin/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as { status?: string } | null;
  const status = String(body?.status ?? "");
  if (!isAdminReportStatus(status)) {
    return NextResponse.json({ error: "Invalid report status" }, { status: 400 });
  }

  try {
    const report = await updateReport(id, status);
    return NextResponse.json({ report });
  } catch (error) {
    return fail(error, "Failed to update report");
  }
}
