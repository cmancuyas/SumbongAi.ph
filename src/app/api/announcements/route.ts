import { NextResponse } from "next/server";

import { listAnnouncements } from "@/lib/admin/service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const announcements = await listAnnouncements(true);
    return NextResponse.json({
      announcements: announcements.map((row) => ({
        id: row.id,
        source: row.source,
        title: row.title,
        body: row.body,
        postedAt: row.published_at ?? row.created_at,
        priority: row.priority,
      })),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load announcements" },
      { status: 500 },
    );
  }
}
