"use client";

import { useRealtimeEvent } from "@/hooks/use-realtime";
import { REALTIME_EVENTS } from "@/lib/realtime/events";
import type { AnnouncementPostedEvent } from "@/lib/realtime/types";

export function useAnnouncementRealtime(
  handler: (event: AnnouncementPostedEvent) => void,
  enabled = true,
) {
  useRealtimeEvent(REALTIME_EVENTS.ANNOUNCEMENT_POSTED, handler, enabled);
}
