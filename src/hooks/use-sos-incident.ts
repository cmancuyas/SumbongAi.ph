"use client";

import { useCallback, useEffect, useState } from "react";

import { useIncidentRealtime } from "@/hooks/use-incident-realtime";
import { useRealtimeStatus } from "@/hooks/use-realtime-status";
import { nextSosStatus } from "@/lib/sos/constants";
import { isDemoMode } from "@/lib/supabase/env";
import type { SosIncidentDetail, SosStatus } from "@/lib/sos/types";

async function parseError(response: Response) {
  const payload = (await response.json().catch(() => null)) as { error?: string } | null;
  return payload?.error ?? response.statusText;
}

export function useSosIncident(id: string | undefined) {
  const { live } = useRealtimeStatus();
  const [incident, setIncident] = useState<SosIncidentDetail | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!id) return null;
    const response = await fetch(`/api/sos/${id}`, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(await parseError(response));
    }
    const payload = (await response.json()) as { incident: SosIncidentDetail };
    setIncident(payload.incident);
    return payload.incident;
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    refresh()
      .catch((cause) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : "Could not load SOS");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    const timer = window.setInterval(
      () => {
        void refresh().catch(() => undefined);
      },
      live ? 60000 : 8000,
    );

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [id, live, refresh]);

  useIncidentRealtime(id, () => {
    void refresh().catch(() => undefined);
  });

  const updateStatus = useCallback(
    async (status: SosStatus) => {
      if (!id) return;
      const response = await fetch(`/api/sos/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        throw new Error(await parseError(response));
      }
      const payload = (await response.json()) as { incident: SosIncidentDetail };
      setIncident(payload.incident);
      return payload.incident;
    },
    [id],
  );

  const advance = useCallback(async () => {
    if (!incident) return;
    const next = nextSosStatus(incident.status);
    if (!next) return incident;
    return updateStatus(next);
  }, [incident, updateStatus]);

  useEffect(() => {
    if (!incident || !isDemoMode()) return;
    if (incident.status === "resolved" || incident.status === "on_scene") return;

    const timer = window.setTimeout(() => {
      void fetch(`/api/sos/${incident.id}/advance`, { method: "POST" })
        .then((response) => (response.ok ? response.json() : null))
        .then((payload: { incident?: SosIncidentDetail } | null) => {
          if (payload?.incident) setIncident(payload.incident);
        });
    }, 6000);

    return () => window.clearTimeout(timer);
  }, [incident]);

  return { incident, loading, error, refresh, updateStatus, advance, live };
}
