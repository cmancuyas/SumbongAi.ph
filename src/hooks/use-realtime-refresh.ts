"use client";

import { useEffect, useRef } from "react";

import { useRealtimeEvent } from "@/hooks/use-realtime";
import type { RealtimeEventName } from "@/lib/realtime/events";

export function useRealtimeRefresh(
  events: readonly RealtimeEventName[],
  refresh: () => void | Promise<unknown>,
  options?: { debounceMs?: number; enabled?: boolean },
) {
  const refreshRef = useRef(refresh);
  const timerRef = useRef<number | null>(null);
  const debounceMs = options?.debounceMs ?? 250;

  useEffect(() => {
    refreshRef.current = refresh;
  }, [refresh]);

  useRealtimeEvent(
    events,
    () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        void refreshRef.current();
      }, debounceMs);
    },
    options?.enabled ?? true,
  );

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );
}
