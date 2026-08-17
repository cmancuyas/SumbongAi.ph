import { NextResponse } from "next/server";

import { fail, requireMarketActor } from "@/lib/market/http";
import { listThreads, openThread } from "@/lib/market/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireMarketActor();
  if (auth.error) return auth.error;

  try {
    const threads = await listThreads(auth.actor);
    return NextResponse.json({ threads, actor: auth.actor });
  } catch (error) {
    return fail(error, "Failed to load chats");
  }
}

export async function POST(request: Request) {
  const auth = await requireMarketActor();
  if (auth.error) return auth.error;

  const body = (await request.json().catch(() => null)) as { listing_id?: string } | null;
  const listingId = String(body?.listing_id ?? "");
  if (!listingId) {
    return NextResponse.json({ error: "listing_id is required" }, { status: 400 });
  }

  try {
    const thread = await openThread(listingId, auth.actor);
    if (!thread) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }
    return NextResponse.json({ thread }, { status: 201 });
  } catch (error) {
    return fail(error, "Failed to start chat");
  }
}
