"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useFloodRealtime } from "@/hooks/use-flood-realtime";
import { useGeolocation } from "@/hooks/use-geolocation";
import { useIncidentRealtime } from "@/hooks/use-incident-realtime";
import type { FloodReport } from "@/lib/flood/types";
import { haversineKm, NEARBY_RADIUS_KM } from "@/lib/maps/geo";
import { communityPins } from "@/lib/maps/pins";
import type { CommunityPin, MapFilter } from "@/lib/maps/types";
import { floodReportToCommunityPin, incidentToCommunityPin } from "@/lib/realtime/map-ui";
import { isDemoMode } from "@/lib/supabase/env";
import type { SosIncident } from "@/lib/sos/types";

export function useCommunityMap() {
  const { locate, fix, status, error } = useGeolocation();
  const [filter, setFilter] = useState<MapFilter>("all");
  const [nearbyOnly, setNearbyOnly] = useState(false);
  const [livePins, setLivePins] = useState<CommunityPin[]>([]);
  const [floodPins, setFloodPins] = useState<CommunityPin[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const loadLivePins = useCallback(async () => {
    try {
      const response = await fetch("/api/sos", { cache: "no-store" });
      if (!response.ok) return;
      const payload = (await response.json()) as { incidents?: SosIncident[] };
      setLivePins((payload.incidents ?? []).map(incidentToCommunityPin));
    } catch {
      // Keep static community pins if the live queue is unavailable.
    }
  }, []);

  const loadFloodPins = useCallback(async () => {
    try {
      const response = await fetch("/api/flood", { cache: "no-store" });
      if (!response.ok) return;
      const payload = (await response.json()) as { reports?: FloodReport[] };
      setFloodPins((payload.reports ?? []).map(floodReportToCommunityPin));
    } catch {
      // Flood overlay is optional on the mixed emergency map.
    }
  }, []);

  useEffect(() => {
    locate();
  }, [locate]);

  useEffect(() => {
    void loadLivePins();
    void loadFloodPins();
  }, [loadFloodPins, loadLivePins]);

  useIncidentRealtime(undefined, () => {
    void loadLivePins();
  });

  useFloodRealtime(undefined, () => {
    void loadFloodPins();
  });

  const origin = useMemo(
    () =>
      fix
        ? { lat: fix.lat, lng: fix.lng }
        : { lat: 14.211, lng: 121.1653 },
    [fix],
  );

  const pins = useMemo(() => {
    const liveIds = new Set(
      livePins.map((pin) => pin.incidentId).filter((id): id is string => Boolean(id)),
    );
    return [
      ...livePins,
      ...floodPins,
      ...(isDemoMode()
        ? communityPins.filter((pin) => !pin.incidentId || !liveIds.has(pin.incidentId))
        : []),
    ];
  }, [floodPins, livePins]);

  const visiblePins = useMemo(() => {
    const q = query.trim().toLowerCase();

    return pins
      .map((pin) => ({
        ...pin,
        distanceKm: haversineKm(origin, { lat: pin.lat, lng: pin.lng }),
      }))
      .filter((pin) => (filter === "all" ? true : pin.category === filter))
      .filter((pin) =>
        q ? `${pin.title} ${pin.address} ${pin.category}`.toLowerCase().includes(q) : true,
      )
      .filter((pin) => (nearbyOnly ? pin.distanceKm <= NEARBY_RADIUS_KM : true))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [filter, nearbyOnly, origin, pins, query]);

  const selected = visiblePins.find((pin) => pin.id === selectedId) ?? visiblePins[0] ?? null;

  return {
    status,
    error,
    locate,
    origin,
    filter,
    setFilter,
    nearbyOnly,
    setNearbyOnly,
    selectedId: selected?.id ?? null,
    setSelectedId,
    query,
    setQuery,
    visiblePins,
    selected,
  };
}

export type LocatedPin = CommunityPin & { distanceKm: number };
