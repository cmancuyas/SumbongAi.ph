"use client";

import { useCallback, useState } from "react";

import { CALAMBA_FALLBACK } from "@/lib/sos/constants";

export type GeoStatus = "idle" | "locating" | "ready" | "denied" | "unsupported" | "error";

export type GeoFix = {
  lat: number;
  lng: number;
  accuracy_m: number | null;
  label: string;
  fallback: boolean;
};

export function useGeolocation() {
  const [status, setStatus] = useState<GeoStatus>("idle");
  const [fix, setFix] = useState<GeoFix | null>(null);
  const [error, setError] = useState<string | null>(null);

  const applyFallback = useCallback((nextStatus: GeoStatus, message: string) => {
    setStatus(nextStatus);
    setFix(null);
    setError(message);
  }, []);

  const useCityCenter = useCallback(() => {
    setFix({
      lat: CALAMBA_FALLBACK.lat,
      lng: CALAMBA_FALLBACK.lng,
      accuracy_m: null,
      label: CALAMBA_FALLBACK.label,
      fallback: true,
    });
    setStatus("ready");
    setError(null);
  }, []);

  const locate = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      applyFallback("unsupported", "This device cannot provide GPS.");
      return;
    }

    setStatus("locating");
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFix({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy_m: position.coords.accuracy ?? null,
          label: `${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)}`,
          fallback: false,
        });
        setStatus("ready");
      },
      (geoError) => {
        if (geoError.code === geoError.PERMISSION_DENIED) {
          applyFallback("denied", "Location permission denied. Enable GPS to file an accurate SOS.");
          return;
        }
        applyFallback("error", "Could not lock GPS. Retry or use Calamba City center.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 },
    );
  }, [applyFallback]);

  return { status, fix, error, locate, useCityCenter };
}
