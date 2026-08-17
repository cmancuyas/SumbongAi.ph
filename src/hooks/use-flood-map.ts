"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useFloodRealtime } from "@/hooks/use-flood-realtime";
import { useGeolocation } from "@/hooks/use-geolocation";
import { FLOOD_LEVELS, type FloodLevel } from "@/lib/flood/types";
import { haversineKm } from "@/lib/maps/geo";
import { floodReportToCommunityPin } from "@/lib/realtime/map-ui";
import type { FloodReport } from "@/lib/flood/types";

export function useFloodMap() {
  const { locate, fix, status, error } = useGeolocation();
  const [reports, setReports] = useState<FloodReport[]>([]);
  const [levelFilter, setLevelFilter] = useState<"all" | FloodLevel>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/flood", { cache: "no-store" });
      if (!response.ok) return;
      const payload = (await response.json()) as { reports?: FloodReport[] };
      setReports(payload.reports ?? []);
    } catch {
      // Keep last known pins if the queue is unavailable.
    }
  }, []);

  useEffect(() => {
    locate();
  }, [locate]);

  useEffect(() => {
    void load();
  }, [load]);

  useFloodRealtime(undefined, () => {
    void load();
  });

  const origin = useMemo(
    () => (fix ? { lat: fix.lat, lng: fix.lng } : { lat: 14.211, lng: 121.1653 }),
    [fix],
  );

  const visibleReports = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports
      .filter((report) => (levelFilter === "all" ? true : report.level === levelFilter))
      .filter((report) =>
        q
          ? `${report.description} ${report.location_label} ${report.level}`
              .toLowerCase()
              .includes(q)
          : true,
      )
      .map((report) => ({
        ...report,
        distanceKm: haversineKm(origin, { lat: report.lat, lng: report.lng }),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [levelFilter, origin, query, reports]);

  const pins = useMemo(
    () => visibleReports.map((report) => floodReportToCommunityPin(report)),
    [visibleReports],
  );

  const selectedReport =
    visibleReports.find((report) => report.id === selectedId) ?? visibleReports[0] ?? null;

  return {
    status,
    error,
    locate,
    origin,
    reports: visibleReports,
    pins,
    levels: FLOOD_LEVELS,
    levelFilter,
    setLevelFilter,
    selectedId: selectedReport?.id ?? null,
    setSelectedId,
    selected: selectedReport,
    query,
    setQuery,
    reload: load,
  };
}
