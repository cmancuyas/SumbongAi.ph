"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useAnnouncementRealtime } from "@/hooks/use-announcement-realtime";
import { useIncidentRealtime } from "@/hooks/use-incident-realtime";
import { fetchHomeFeed } from "@/lib/feed";
import type { FeedSection, HomeFeedData } from "@/lib/feed-types";
import { haversineKm } from "@/lib/maps/geo";
import {
  announcementToFeed,
  incidentToEmergencyReport,
  incidentToFeedIncident,
} from "@/lib/realtime/map-ui";
import { isDemoMode } from "@/lib/supabase/env";
import type { SosIncident } from "@/lib/sos/types";
import type { Incident } from "@/lib/types";

export type FeedStatus = "loading" | "success" | "error";

function matchesQuery(haystack: string, query: string) {
  return haystack.toLowerCase().includes(query.trim().toLowerCase());
}

function mergeLiveIncidents(
  feed: HomeFeedData,
  incidents: SosIncident[],
  origin: { lat: number; lng: number },
): HomeFeedData {
  const liveNearby = incidents.map((incident) => {
    const mapped = incidentToFeedIncident(incident);
    return {
      ...mapped,
      distanceKm: haversineKm(origin, { lat: incident.lat, lng: incident.lng }),
    };
  });
  const liveEmergency = incidents
    .filter((row) => row.status !== "resolved")
    .map((incident) => {
      const mapped = incidentToEmergencyReport(incident);
      return {
        ...mapped,
        distanceKm: haversineKm(origin, { lat: incident.lat, lng: incident.lng }),
      };
    });
  const nearbyIds = new Set(liveNearby.map((row) => row.id));
  const emergencyIds = new Set(liveEmergency.map((row) => row.id));
  const keepSeed = isDemoMode();

  return {
    ...feed,
    nearby: keepSeed
      ? [...liveNearby, ...feed.nearby.filter((row) => !nearbyIds.has(row.id))]
      : liveNearby,
    emergency: keepSeed
      ? [...liveEmergency, ...feed.emergency.filter((row) => !emergencyIds.has(row.id))]
      : liveEmergency,
    community: keepSeed ? feed.community : [],
    lostFound: keepSeed ? feed.lostFound : [],
  };
}

export function useHomeFeed() {
  const [status, setStatus] = useState<FeedStatus>("loading");
  const [data, setData] = useState<HomeFeedData | null>(null);
  const [section, setSection] = useState<FeedSection>("nearby");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [origin, setOrigin] = useState({ lat: 14.211, lng: 121.1653 });

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 220);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setOrigin({ lat: position.coords.latitude, lng: position.coords.longitude });
      },
      () => undefined,
      { maximumAge: 60000, timeout: 8000 },
    );
  }, []);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setStatus("loading");
      try {
        const [next, announcementsRes, sosRes] = await Promise.all([
          fetchHomeFeed(),
          fetch("/api/announcements", { cache: "no-store" }).catch(() => null),
          fetch("/api/sos", { cache: "no-store" }).catch(() => null),
        ]);

        if (announcementsRes?.ok) {
          const payload = (await announcementsRes.json()) as {
            announcements?: HomeFeedData["announcements"];
          };
          next.announcements = payload.announcements ?? [];
        } else if (!isDemoMode()) {
          next.announcements = [];
        }

        if (!isDemoMode()) {
          next.nearby = [];
          next.emergency = [];
          next.community = [];
          next.lostFound = [];
        }

        let incidents: SosIncident[] = [];
        if (sosRes?.ok) {
          const payload = (await sosRes.json()) as { incidents?: SosIncident[] };
          incidents = payload.incidents ?? [];
        }

        setData(mergeLiveIncidents(next, incidents, origin));
        setStatus("success");
      } catch {
        if (!silent) {
          setData(null);
          setStatus("error");
        }
      }
    },
    [origin],
  );

  useEffect(() => {
    void load();
  }, [load]);

  useAnnouncementRealtime((event) => {
    const posted = announcementToFeed(event.announcement);
    setData((current) => {
      if (!current) return current;
      const rest = current.announcements.filter((row) => row.id !== posted.id);
      return { ...current, announcements: [posted, ...rest] };
    });
  });

  useIncidentRealtime(undefined, () => {
    void load(true);
  });

  const criticalAlerts = useMemo<Incident[]>(() => {
    if (!data) return [];
    return data.nearby.filter(
      (incident) => incident.severity === "critical" && incident.distanceKm <= 2,
    );
  }, [data]);

  const items = useMemo(() => {
    if (!data) {
      return {
        nearby: [],
        emergency: [],
        community: [],
        lostFound: [],
        announcements: [],
      } satisfies HomeFeedData;
    }

    const q = debouncedQuery;

    return {
      nearby: data.nearby.filter((item) =>
        matchesQuery(`${item.title} ${item.address} ${item.type}`, q),
      ),
      emergency: data.emergency.filter((item) =>
        matchesQuery(`${item.title} ${item.address} ${item.summary} ${item.reporter}`, q),
      ),
      community: data.community.filter((item) =>
        matchesQuery(`${item.author} ${item.neighborhood} ${item.body}`, q),
      ),
      lostFound: data.lostFound.filter((item) =>
        matchesQuery(`${item.title} ${item.description} ${item.location} ${item.status}`, q),
      ),
      announcements: data.announcements.filter((item) =>
        matchesQuery(`${item.source} ${item.title} ${item.body}`, q),
      ),
    };
  }, [data, debouncedQuery]);

  const counts = {
    nearby: items.nearby.length,
    emergency: items.emergency.length,
    community: items.community.length,
    "lost-found": items.lostFound.length,
    announcements: items.announcements.length,
  } as const;

  const visibleCount = counts[section];

  return {
    status,
    data,
    items,
    counts,
    visibleCount,
    section,
    setSection,
    query,
    setQuery,
    criticalAlerts,
    reload: load,
    isEmpty: status === "success" && visibleCount === 0,
  };
}
