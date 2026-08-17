"use client";

import { useCallback, useEffect, useState } from "react";

async function parseError(response: Response) {
  const payload = (await response.json().catch(() => null)) as { error?: string } | null;
  return payload?.error ?? response.statusText;
}

export function useAdminFetch<T>(url: string, enabled = true) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!enabled) return null;
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error(await parseError(response));
    const payload = (await response.json()) as T;
    setData(payload);
    setError(null);
    return payload;
  }, [enabled, url]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setLoading(true);
    reload()
      .catch((cause) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : "Request failed");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, reload]);

  return { data, loading, error, setData, setError, reload };
}

export async function adminRequest<T>(url: string, init?: RequestInit) {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!response.ok) throw new Error(await parseError(response));
  return (await response.json()) as T;
}
