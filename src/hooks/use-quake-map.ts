"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useGeolocation } from "@/hooks/use-geolocation";
import { useQuakeRealtime } from "@/hooks/use-quake-realtime";
import { haversineKm } from "@/lib/maps/geo";
import type { EarthquakeFeed, FeltIntensity } from "@/lib/quake/types";

export type QuakeWindow = "24h" | "7d" | "30d";
export type MagnitudeFilter = "all" | "3" | "4" | "5";
export type QuakeSelection =
  | { kind: "epicenter"; id: string }
  | { kind: "felt"; id: string }
  | { kind: "damage"; id: string }
  | null;

const WINDOW_MS: Record<QuakeWindow, number> = {
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
};

export function useQuakeMap() {
  const { locate, fix, status, error } = useGeolocation();
  const [feed, setFeed] = useState<EarthquakeFeed | null>(null);
  const [window, setWindow] = useState<QuakeWindow>("7d");
  const [minMag, setMinMag] = useState<MagnitudeFilter>("all");
  const [intensityFilter, setIntensityFilter] = useState<"all" | FeltIntensity>("all");
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showFelt, setShowFelt] = useState(true);
  const [selected, setSelected] = useState<QuakeSelection>(null);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/earthquakes?feed=1", { cache: "no-store" });
      if (!response.ok) return;
      const payload = (await response.json()) as EarthquakeFeed;
      setFeed(payload);
    } catch {
      // Keep last known feed.
    }
  }, []);

  useEffect(() => {
    locate();
  }, [locate]);

  useEffect(() => {
    void load();
  }, [load]);

  useQuakeRealtime(() => {
    void load();
  });

  const origin = useMemo(
    () => (fix ? { lat: fix.lat, lng: fix.lng } : { lat: 14.211, lng: 121.1653 }),
    [fix],
  );

  const earthquakes = useMemo(() => {
    const cutoff = Date.now() - WINDOW_MS[window];
    const mag = minMag === "all" ? 0 : Number(minMag);
    const q = query.trim().toLowerCase();
    return (feed?.earthquakes ?? [])
      .filter((row) => +new Date(row.occurred_at) >= cutoff)
      .filter((row) => row.magnitude >= mag)
      .filter((row) =>
        q ? `${row.location_label} ${row.magnitude} ${row.source}`.toLowerCase().includes(q) : true,
      )
      .map((row) => ({
        ...row,
        distanceKm: haversineKm(origin, { lat: row.lat, lng: row.lng }),
      }));
  }, [feed?.earthquakes, minMag, origin, query, window]);

  const reports = useMemo(() => {
    const ids = new Set(earthquakes.map((row) => row.id));
    const cutoff = Date.now() - WINDOW_MS[window];
    return (feed?.reports ?? []).filter((row) => {
      if (+new Date(row.created_at) < cutoff) return false;
      if (intensityFilter !== "all" && row.intensity !== intensityFilter) return false;
      if (row.earthquake_id && !ids.has(row.earthquake_id) && minMag !== "all") return false;
      return true;
    });
  }, [earthquakes, feed?.reports, intensityFilter, minMag, window]);

  const damage = useMemo(() => {
    const cutoff = Date.now() - WINDOW_MS[window];
    return (feed?.damage ?? []).filter((row) => +new Date(row.created_at) >= cutoff);
  }, [feed?.damage, window]);

  return {
    status,
    error,
    locate,
    origin,
    feed,
    earthquakes,
    reports,
    damage,
    sources: feed?.sources ?? { phivolcs: false, usgs: false },
    syncedAt: feed?.synced_at ?? null,
    window,
    setWindow,
    minMag,
    setMinMag,
    intensityFilter,
    setIntensityFilter,
    showHeatmap,
    setShowHeatmap,
    showFelt,
    setShowFelt,
    selected,
    setSelected,
    query,
    setQuery,
    reload: load,
  };
}
