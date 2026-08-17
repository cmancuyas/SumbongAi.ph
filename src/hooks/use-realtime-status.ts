"use client";

import { useEffect, useState } from "react";

import {
  getRealtimeStatus,
  retainRealtimeClient,
  subscribeRealtimeStatus,
} from "@/lib/realtime/client";
import type { RealtimeConnection } from "@/lib/realtime/types";

export function useRealtimeStatus() {
  const [connection, setConnection] = useState<RealtimeConnection>(getRealtimeStatus);

  useEffect(() => {
    const release = retainRealtimeClient();
    const unsubscribe = subscribeRealtimeStatus(setConnection);
    return () => {
      unsubscribe();
      release();
    };
  }, []);

  return {
    ...connection,
    live: connection.status === "live",
  };
}
