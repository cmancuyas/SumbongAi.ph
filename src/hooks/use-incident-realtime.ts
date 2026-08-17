"use client";

import { useEffect, useRef } from "react";

import { useRealtimeEvent } from "@/hooks/use-realtime";
import { INCIDENT_REALTIME_EVENTS } from "@/lib/realtime/events";
import type { IncidentRealtimeEvent } from "@/lib/realtime/types";

export function useIncidentRealtime(
  incidentId: string | undefined,
  handler: (event: IncidentRealtimeEvent) => void,
  enabled = true,
) {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useRealtimeEvent(
    INCIDENT_REALTIME_EVENTS,
    (event) => {
      if (incidentId && event.incidentId !== incidentId) return;
      handlerRef.current(event);
    },
    enabled,
  );
}
