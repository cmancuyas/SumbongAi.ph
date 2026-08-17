"use client";

import { useCallback, useState } from "react";

import { useSosContext } from "@/components/sos/sos-provider";
import type { CreateSosInput, SosIncident, SosIncidentDetail } from "@/lib/sos/types";

async function parseError(response: Response) {
  const payload = (await response.json().catch(() => null)) as { error?: string } | null;
  return payload?.error ?? response.statusText;
}

export function useSos() {
  const { activeId, lastType, setActiveIncident, setLastType } = useSosContext();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createIncident = useCallback(
    async (input: CreateSosInput) => {
      setCreating(true);
      setError(null);
      try {
        const response = await fetch("/api/sos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
        if (!response.ok) {
          throw new Error(await parseError(response));
        }
        const payload = (await response.json()) as { incident: SosIncidentDetail };
        setLastType(payload.incident.type);
        setActiveIncident(payload.incident);
        return payload.incident;
      } catch (cause) {
        const message = cause instanceof Error ? cause.message : "Could not file SOS";
        setError(message);
        throw cause;
      } finally {
        setCreating(false);
      }
    },
    [setActiveIncident, setLastType],
  );

  const listIncidents = useCallback(async () => {
    const response = await fetch("/api/sos");
    if (!response.ok) {
      throw new Error(await parseError(response));
    }
    const payload = (await response.json()) as { incidents: SosIncident[] };
    return payload.incidents;
  }, []);

  return {
    activeId,
    lastType,
    creating,
    error,
    createIncident,
    listIncidents,
    setActiveIncident,
  };
}
