"use client";

import { useEffect, useRef } from "react";

import { useRealtimeEvent } from "@/hooks/use-realtime";
import { QUAKE_REALTIME_EVENTS } from "@/lib/realtime/events";
import type { QuakeRealtimeEvent } from "@/lib/realtime/types";

export function useQuakeRealtime(
  handler: (event: QuakeRealtimeEvent) => void,
  enabled = true,
) {
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useRealtimeEvent(
    QUAKE_REALTIME_EVENTS,
    (event) => {
      handlerRef.current(event);
    },
    enabled,
  );
}
