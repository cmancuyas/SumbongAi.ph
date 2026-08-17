export const MAP_CATEGORIES = [
  "fire",
  "medical",
  "accident",
  "flood",
  "resolved",
] as const;

export type MapCategory = (typeof MAP_CATEGORIES)[number];

export type MapFilter = "all" | MapCategory;

export type CommunityPin = {
  id: string;
  category: MapCategory;
  title: string;
  address: string;
  lat: number;
  lng: number;
  reportedAt: string;
  severity: "critical" | "moderate";
  incidentId?: string;
  href?: string;
  color?: string;
};

export type RoutePreview = {
  distanceText: string;
  durationText: string;
  result: google.maps.DirectionsResult;
};
