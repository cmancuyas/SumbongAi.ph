"use client";

import { useEffect, useRef } from "react";

import { subscribeRealtimeBus } from "@/lib/realtime/bus";
import { retainRealtimeClient } from "@/lib/realtime/client";
import type { RealtimeEventName } from "@/lib/realtime/events";
import type { RealtimeEvent } from "@/lib/realtime/types";

export function useRealtimeEvent<T extends RealtimeEventName>(
  type: T | readonly T[],
  handler: (event: Extract<RealtimeEvent, { type: T }>) => void,
  enabled = true,
) {
  const handlerRef = useRef(handler);
  const types = Array.isArray(type) ? type : [type];
  const typesKey = types.join("|");

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    if (!enabled) return;
    const wanted = new Set(typesKey.split("|") as T[]);
    const release = retainRealtimeClient();
    const unsubscribe = subscribeRealtimeBus((event) => {
      if (wanted.has(event.type as T)) {
        handlerRef.current(event as Extract<RealtimeEvent, { type: T }>);
      }
    });
    return () => {
      unsubscribe();
      release();
    };
  }, [enabled, typesKey]);
}
