import { NextResponse } from "next/server";

import { fail, requireAdmin } from "@/lib/admin/http";
import { isAccountStatus } from "@/lib/admin/types";
import { updateCitizen } from "@/lib/admin/service";
import { isResponderKind } from "@/lib/respond/types";
import { ROLES } from "@/lib/auth/roles";
import type { UserRole } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const role = body.role == null ? undefined : String(body.role);
  if (role && !ROLES.includes(role as UserRole)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  const accountStatus =
    body.account_status == null ? undefined : String(body.account_status);
  if (accountStatus && !isAccountStatus(accountStatus)) {
    return NextResponse.json({ error: "Invalid account status" }, { status: 400 });
  }

  const kind =
    body.responder_kind == null ? undefined : String(body.responder_kind);
  if (kind && kind !== "null" && !isResponderKind(kind)) {
    return NextResponse.json({ error: "Invalid unit" }, { status: 400 });
  }

  try {
    const citizen = await updateCitizen(id, {
      role: role as UserRole | undefined,
      responder_kind:
        role === "citizen"
          ? null
          : kind && isResponderKind(kind)
            ? kind
            : undefined,
      location: body.location ? String(body.location) : undefined,
      account_status: accountStatus && isAccountStatus(accountStatus) ? accountStatus : undefined,
    });
    return NextResponse.json({ citizen });
  } catch (error) {
    return fail(error, "Failed to update citizen");
  }
}
