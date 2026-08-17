import { NextResponse } from "next/server";

import { fail, requireMarketActor } from "@/lib/market/http";
import { getListing, updateListingStatus } from "@/lib/market/service";
import { isMarketStatus } from "@/lib/market/types";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  try {
    const listing = await getListing(id);
    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }
    return NextResponse.json({ listing });
  } catch (error) {
    return fail(error, "Failed to load listing");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireMarketActor();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as { status?: string } | null;
  const status = String(body?.status ?? "");
  if (!isMarketStatus(status)) {
    return NextResponse.json({ error: "Invalid listing status" }, { status: 400 });
  }

  try {
    const listing = await updateListingStatus(id, status, auth.actor);
    return NextResponse.json({ listing });
  } catch (error) {
    return fail(error, "Failed to update listing");
  }
}
