import type { MapCategory } from "@/lib/maps/types";

export const CALAMBA_CENTER = { lat: 14.211, lng: 121.1653 };

export const NEARBY_RADIUS_KM = 3;

export function haversineKm(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
) {
  const earthKm = 6371;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) ** 2;
  return earthKm * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function toRad(value: number) {
  return (value * Math.PI) / 180;
}

export function isGoogleMapsConfigured() {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  return Boolean(key && key !== "your_google_maps_api_key");
}

export const FILTER_CHIPS: { key: "all" | MapCategory; label: string }[] = [
  { key: "all", label: "All" },
  { key: "fire", label: "Fire" },
  { key: "medical", label: "Medical" },
  { key: "accident", label: "Accident" },
  { key: "flood", label: "Flood" },
  { key: "resolved", label: "Resolved" },
];
