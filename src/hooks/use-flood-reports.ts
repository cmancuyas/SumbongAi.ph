"use client";

import { useCallback, useEffect, useState } from "react";

import { useFloodRealtime } from "@/hooks/use-flood-realtime";
import type { FloodReport } from "@/lib/flood/types";

export function useFloodReports() {
  const [reports, setReports] = useState<FloodReport[]>([]);
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/flood", { cache: "no-store" });
      if (!response.ok) {
        setStatus("error");
        return;
      }
      const payload = (await response.json()) as { reports?: FloodReport[] };
      setReports(payload.reports ?? []);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useFloodRealtime(undefined, () => {
    void load();
  });

  return { reports, status, reload: load };
}
