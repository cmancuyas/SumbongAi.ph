import { NextResponse } from "next/server";

import { getFloodMedia } from "@/lib/flood/service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const row = getFloodMedia(id);
  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return new NextResponse(row.bytes as unknown as BodyInit, {
    headers: {
      "Content-Type": row.mime,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
