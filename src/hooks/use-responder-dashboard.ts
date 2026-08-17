"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useRealtimeRefresh } from "@/hooks/use-realtime-refresh";
import { useRealtimeStatus } from "@/hooks/use-realtime-status";
import { ALL_REALTIME_EVENTS } from "@/lib/realtime/events";
import {
  googleMapsNavigateUrl,
  isPriorityForUnit,
} from "@/lib/respond/constants";
import type {
  DispatchAction,
  RespondActor,
  ResponderIncident,
  ResponderKind,
} from "@/lib/respond/types";

const KIND_KEY = "sumbongai.responderKind";

async function parseError(response: Response) {
  const payload = (await response.json().catch(() => null)) as { error?: string } | null;
  return payload?.error ?? response.statusText;
}

function readStoredKind(): ResponderKind {
  if (typeof window === "undefined") return "firefighter";
  const value = window.localStorage.getItem(KIND_KEY);
  if (
    value === "firefighter" ||
    value === "rescue_volunteer" ||
    value === "ambulance" ||
    value === "barangay"
  ) {
    return value;
  }
  return "firefighter";
}

export function useResponderDashboard() {
  const realtime = useRealtimeStatus();
  const [incidents, setIncidents] = useState<ResponderIncident[]>([]);
  const [actor, setActor] = useState<RespondActor | null>(null);
  const [kind, setKindState] = useState<ResponderKind>("firefighter");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncedAt, setSyncedAt] = useState<number | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const response = await fetch("/api/respond/incidents", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(await parseError(response));
    }
    const payload = (await response.json()) as {
      incidents: ResponderIncident[];
      actor: RespondActor;
    };
    setIncidents(payload.incidents);
    setActor(payload.actor);
    setSyncedAt(Date.now());
    if (payload.actor.responderKind) {
      setKindState(payload.actor.responderKind);
    }
    return payload;
  }, []);

  useRealtimeRefresh(ALL_REALTIME_EVENTS, refresh);

  useEffect(() => {
    if (!actor?.responderKind) {
      setKindState(readStoredKind());
    }
  }, [actor?.responderKind]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    refresh()
      .catch((cause) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : "Could not load incidents");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    const timer = window.setInterval(
      () => {
        void refresh().catch(() => undefined);
      },
      realtime.live ? 60000 : 8000,
    );

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [realtime.live, refresh]);

  const setKind = useCallback((next: ResponderKind) => {
    setKindState(next);
    window.localStorage.setItem(KIND_KEY, next);
  }, []);

  const act = useCallback(
    async (id: string, action: DispatchAction) => {
      const current = incidents.find((row) => row.id === id);
      if (action === "navigate" && current) {
        window.open(
          googleMapsNavigateUrl(current.lat, current.lng),
          "_blank",
          "noopener,noreferrer",
        );
      }

      setPendingId(id);
      setError(null);
      try {
        const response = await fetch(`/api/respond/${id}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        });
        if (!response.ok) {
          throw new Error(await parseError(response));
        }
        const payload = (await response.json()) as { incident: ResponderIncident };
        setIncidents((rows) => {
          if (payload.incident.myAction === "rejected" || payload.incident.status === "resolved") {
            return rows.filter((row) => row.id !== id);
          }
          return rows.map((row) => (row.id === id ? payload.incident : row));
        });
        setSyncedAt(Date.now());
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Action failed");
      } finally {
        setPendingId(null);
      }
    },
    [incidents],
  );

  const queue = useMemo(() => {
    const ranked = [...incidents].sort((a, b) => {
      const aPriority = isPriorityForUnit(a.type, kind) ? 0 : 1;
      const bPriority = isPriorityForUnit(b.type, kind) ? 0 : 1;
      if (aPriority !== bPriority) return aPriority - bPriority;
      if (a.severity !== b.severity) {
        return a.severity === "critical" ? -1 : 1;
      }
      return +new Date(b.timestamp) - +new Date(a.timestamp);
    });
    return {
      priority: ranked.filter((row) => isPriorityForUnit(row.type, kind)),
      other: ranked.filter((row) => !isPriorityForUnit(row.type, kind)),
      all: ranked,
    };
  }, [incidents, kind]);

  return {
    actor,
    kind,
    setKind,
    incidents: queue.all,
    priority: queue.priority,
    other: queue.other,
    loading,
    error,
    live: realtime.live,
    syncedAt,
    pendingId,
    refresh,
    act,
  };
}
