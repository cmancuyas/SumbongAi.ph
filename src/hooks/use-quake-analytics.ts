"use client";

import { useCallback, useEffect, useState } from "react";

import { useQuakeRealtime } from "@/hooks/use-quake-realtime";
import type { EarthquakeAnalytics } from "@/lib/quake/types";

export function useQuakeAnalytics() {
  const [analytics, setAnalytics] = useState<EarthquakeAnalytics | null>(null);
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/earthquakes/analytics", { cache: "no-store" });
      if (!response.ok) {
        setStatus("error");
        return;
      }
      const payload = (await response.json()) as { analytics?: EarthquakeAnalytics };
      setAnalytics(payload.analytics ?? null);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useQuakeRealtime(() => {
    void load();
  });

  return { analytics, status, reload: load };
}
