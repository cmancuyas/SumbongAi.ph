import type { MapCategory } from "@/lib/maps/types";

export const DARK_MAP_STYLES: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#0f172a" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#94a3b8" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0f172a" }] },
  {
    featureType: "administrative",
    elementType: "geometry",
    stylers: [{ color: "#1e293b" }],
  },
  {
    featureType: "poi",
    elementType: "geometry",
    stylers: [{ color: "#1e293b" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#122033" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#334155" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#0f172a" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#475569" }],
  },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#0b3a4a" }],
  },
];

export const PIN_COLORS: Record<MapCategory, string> = {
  fire: "#EF4444",
  medical: "#2563EB",
  accident: "#EAB308",
  flood: "#38BDF8",
  resolved: "#22C55E",
};

export const PIN_LABELS: Record<MapCategory, string> = {
  fire: "Fire",
  medical: "Medical",
  accident: "Road Accident",
  flood: "Flood",
  resolved: "Resolved",
};

export function pinIconUrl(color: string) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="44" height="56" viewBox="0 0 44 56">
      <path d="M22 2C12.06 2 4 10.06 4 20c0 12.5 18 32 18 32s18-19.5 18-32C40 10.06 31.94 2 22 2z" fill="${color}"/>
      <circle cx="22" cy="20" r="7.5" fill="#0F172A"/>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function clusterIconUrl(count: number) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
      <circle cx="24" cy="24" r="22" fill="#1E293B" stroke="#2563EB" stroke-width="3"/>
      <text x="24" y="29" text-anchor="middle" font-size="14" font-family="Inter,Arial" fill="#F8FAFC" font-weight="700">${count}</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function userIconUrl() {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
      <circle cx="14" cy="14" r="12" fill="#2563EB" fill-opacity="0.22"/>
      <circle cx="14" cy="14" r="6" fill="#2563EB" stroke="#F8FAFC" stroke-width="2"/>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
