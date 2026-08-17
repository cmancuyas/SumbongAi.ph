"use client";

import { useEffect, useRef } from "react";

import { useRealtimeEvent } from "@/hooks/use-realtime";
import { FLOOD_REALTIME_EVENTS } from "@/lib/realtime/events";
import type { FloodRealtimeEvent } from "@/lib/realtime/types";

export function useFloodRealtime(
  reportId: string | undefined,
  handler: (event: FloodRealtimeEvent) => void,
  enabled = true,
) {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useRealtimeEvent(
    FLOOD_REALTIME_EVENTS,
    (event) => {
      if (reportId && event.reportId !== reportId) return;
      handlerRef.current(event);
    },
    enabled,
  );
}
