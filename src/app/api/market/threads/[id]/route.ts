import { NextResponse } from "next/server";

import { fail, requireMarketActor } from "@/lib/market/http";
import { getThread, sendMessage } from "@/lib/market/service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireMarketActor();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  try {
    const thread = await getThread(id, auth.actor);
    if (!thread) {
      return NextResponse.json({ error: "Chat not found" }, { status: 404 });
    }
    return NextResponse.json({ thread, actor: auth.actor });
  } catch (error) {
    return fail(error, "Failed to load chat");
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireMarketActor();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as { body?: string } | null;
  const text = String(body?.body ?? "");

  try {
    const thread = await sendMessage(id, auth.actor, text);
    return NextResponse.json({ thread, actor: auth.actor });
  } catch (error) {
    return fail(error, "Failed to send message");
  }
}
