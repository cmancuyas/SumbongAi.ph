"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import type { MarketCategory, MarketKind, MarketListing } from "@/lib/market/types";

async function parseError(response: Response) {
  const payload = (await response.json().catch(() => null)) as { error?: string } | null;
  return payload?.error ?? response.statusText;
}

export function useMarketplace() {
  const [listings, setListings] = useState<MarketListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<MarketKind | "all">("all");
  const [category, setCategory] = useState<MarketCategory | "all">("all");
  const [location, setLocation] = useState("All Calamba");

  const reload = useCallback(async () => {
    const response = await fetch("/api/market/listings", { cache: "no-store" });
    if (!response.ok) throw new Error(await parseError(response));
    const payload = (await response.json()) as { listings: MarketListing[] };
    setListings(payload.listings);
    setError(null);
    return payload.listings;
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    reload()
      .catch((cause) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : "Could not load marketplace");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reload]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((row) => {
      if (kind !== "all" && row.kind !== kind) return false;
      if (category !== "all" && row.category !== category) return false;
      if (location !== "All Calamba" && row.location !== location) return false;
      if (!q) return true;
      return `${row.title} ${row.description} ${row.seller.name} ${row.location} ${row.category}`
        .toLowerCase()
        .includes(q);
    });
  }, [category, kind, listings, location, query]);

  return {
    listings: visible,
    all: listings,
    loading,
    error,
    query,
    setQuery,
    kind,
    setKind,
    category,
    setCategory,
    location,
    setLocation,
    reload,
  };
}
