import { NextResponse } from "next/server";

import { listRealtimeEvents } from "@/lib/realtime/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const after = new URL(request.url).searchParams.get("after");
  return NextResponse.json({ events: listRealtimeEvents(after) });
}
