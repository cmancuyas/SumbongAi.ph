import type { AppNotification, Incident, IncidentType } from "@/lib/types";

export const CITY = {
  name: "Calamba City",
  region: "Laguna",
  coordinates: "14.2110° N, 121.1653° E",
};

export const TYPE_META: Record<
  IncidentType,
  { label: string; color: string; chip: string }
> = {
  fire: { label: "Fire", color: "#EF4444", chip: "🔥" },
  flood: { label: "Flood", color: "#2563EB", chip: "💧" },
  accident: { label: "Accident", color: "#F59E0B", chip: "⚠️" },
  crime: { label: "Crime", color: "#6366F1", chip: "🛡️" },
};

export const incidents: Incident[] = [
  {
    id: "inc-rizal-fire",
    type: "fire",
    title: "Residential Fire on Rizal Ave",
    address: "Rizal Ave, Brgy. 1, Calamba",
    city: "Calamba City",
    distanceKm: 0.8,
    reportedAt: "2026-08-16T16:48:00+08:00",
    severity: "critical",
    status: "dispatched",
    description:
      "Multiple callers reported thick smoke and visible flames from a two-storey residence. Neighbors say occupants have evacuated. BFP units are en route.",
    coordinates: { lat: 14.2118, lng: 121.1659 },
    mapPosition: { x: 38, y: 42 },
    photos: ["interior-smoke", "street-view"],
    confirmations: { yes: 14, no: 1 },
    timeline: [
      {
        id: "t1",
        label: "Reported",
        detail: "Citizen SOS from Rizal Ave",
        time: "5 min ago",
        done: true,
      },
      {
        id: "t2",
        label: "Verified by AI",
        detail: "Visual + audio match: structure fire",
        time: "4 min ago",
        done: true,
      },
      {
        id: "t3",
        label: "Community confirmed",
        detail: "14 nearby residents confirmed",
        time: "3 min ago",
        done: true,
      },
      {
        id: "t4",
        label: "Responders dispatched",
        detail: "BFP Calamba Engine 2 + EMS",
        time: "2 min ago",
        done: true,
      },
      {
        id: "t5",
        label: "On scene",
        detail: "Awaiting unit arrival",
        time: "Pending",
        done: false,
      },
    ],
  },
  {
    id: "inc-crossing-flood",
    type: "flood",
    title: "Flash Flood at Crossing",
    address: "Crossing, National Hwy, Calamba",
    city: "Calamba City",
    distanceKm: 1.2,
    reportedAt: "2026-08-16T16:41:00+08:00",
    severity: "critical",
    status: "community-confirmed",
    description:
      "Knee-deep floodwater is stalling traffic at Crossing. Water is still rising after continuous rain. Several vehicles are stranded near the underpass.",
    coordinates: { lat: 14.2096, lng: 121.1668 },
    mapPosition: { x: 62, y: 58 },
    photos: ["flooded-road"],
    confirmations: { yes: 21, no: 0 },
    timeline: [
      {
        id: "t1",
        label: "Reported",
        detail: "Multiple Crossing commuters",
        time: "12 min ago",
        done: true,
      },
      {
        id: "t2",
        label: "Verified by AI",
        detail: "Rain + drainage overflow pattern",
        time: "10 min ago",
        done: true,
      },
      {
        id: "t3",
        label: "Community confirmed",
        detail: "21 nearby confirmations",
        time: "8 min ago",
        done: true,
      },
      {
        id: "t4",
        label: "Responders dispatched",
        detail: "CDRRMO flood response queued",
        time: "Pending",
        done: false,
      },
    ],
  },
  {
    id: "inc-slex-accident",
    type: "accident",
    title: "Vehicular Accident on SLEX",
    address: "SLEX northbound, Canlubang exit",
    city: "Calamba City",
    distanceKm: 2.4,
    reportedAt: "2026-08-16T16:35:00+08:00",
    severity: "moderate",
    status: "ai-verified",
    description:
      "Two-vehicle collision on the northbound lane. One lane is blocked. No confirmed fatalities. Traffic is backing up toward the Canlubang exit.",
    coordinates: { lat: 14.2042, lng: 121.1511 },
    mapPosition: { x: 22, y: 72 },
    photos: ["highway"],
    confirmations: { yes: 6, no: 2 },
    timeline: [
      {
        id: "t1",
        label: "Reported",
        detail: "Dashcam + motorist report",
        time: "18 min ago",
        done: true,
      },
      {
        id: "t2",
        label: "Verified by AI",
        detail: "Collision signature confirmed",
        time: "16 min ago",
        done: true,
      },
      {
        id: "t3",
        label: "Community confirmed",
        detail: "Awaiting more nearby reports",
        time: "Pending",
        done: false,
      },
    ],
  },
  {
    id: "inc-mall-crime",
    type: "crime",
    title: "Robbery at Crossing Mall",
    address: "Crossing Mall, Brgy. Uno",
    city: "Calamba City",
    distanceKm: 1.6,
    reportedAt: "2026-08-16T16:28:00+08:00",
    severity: "critical",
    status: "dispatched",
    description:
      "Witnesses reported a snatching incident near the mall entrance. Suspect fled toward the jeepney terminal. PNP Calamba has been notified.",
    coordinates: { lat: 14.2104, lng: 121.1674 },
    mapPosition: { x: 74, y: 34 },
    photos: ["mall-entrance"],
    confirmations: { yes: 9, no: 1 },
    timeline: [
      {
        id: "t1",
        label: "Reported",
        detail: "Mall security + bystander",
        time: "25 min ago",
        done: true,
      },
      {
        id: "t2",
        label: "Verified by AI",
        detail: "Pattern matches snatching cluster",
        time: "23 min ago",
        done: true,
      },
      {
        id: "t3",
        label: "Responders dispatched",
        detail: "PNP mobile patrol assigned",
        time: "20 min ago",
        done: true,
      },
    ],
  },
  {
    id: "inc-canlubang-grass",
    type: "fire",
    title: "Grass Fire near Canlubang",
    address: "Canlubang industrial corridor",
    city: "Calamba City",
    distanceKm: 3.1,
    reportedAt: "2026-08-16T16:12:00+08:00",
    severity: "moderate",
    status: "reported",
    description:
      "A grass fire is spreading along an empty lot near the industrial corridor. Wind is pushing smoke toward nearby warehouses.",
    coordinates: { lat: 14.1988, lng: 121.1482 },
    mapPosition: { x: 48, y: 78 },
    photos: ["grass-lot"],
    confirmations: { yes: 3, no: 0 },
    timeline: [
      {
        id: "t1",
        label: "Reported",
        detail: "Warehouse security guard",
        time: "41 min ago",
        done: true,
      },
      {
        id: "t2",
        label: "Verified by AI",
        detail: "Awaiting corroborating media",
        time: "Pending",
        done: false,
      },
    ],
  },
];

export const notifications: AppNotification[] = [
  {
    id: "n1",
    type: "fire",
    title: "Critical fire 0.8 km from you",
    snippet: "Residential fire on Rizal Ave is now in active dispatch.",
    time: "2 min ago",
    severity: "critical",
    unread: true,
    incidentId: "inc-rizal-fire",
  },
  {
    id: "n2",
    type: "system",
    title: "Your report was verified by AI",
    snippet: "SumbongAI confirmed the Crossing flood with 94% confidence.",
    time: "8 min ago",
    severity: "info",
    unread: true,
    incidentId: "inc-crossing-flood",
  },
  {
    id: "n3",
    type: "flood",
    title: "Flash flood alert — Crossing",
    snippet: "Knee-deep water reported. Avoid the underpass.",
    time: "12 min ago",
    severity: "critical",
    unread: true,
    incidentId: "inc-crossing-flood",
  },
  {
    id: "n4",
    type: "accident",
    title: "SLEX lane blocked",
    snippet: "Two-vehicle collision near Canlubang exit. Expect delays.",
    time: "18 min ago",
    severity: "moderate",
    unread: false,
    incidentId: "inc-slex-accident",
  },
  {
    id: "n5",
    type: "crime",
    title: "Responders dispatched",
    snippet: "PNP mobile patrol is moving to Crossing Mall.",
    time: "20 min ago",
    severity: "critical",
    unread: false,
    incidentId: "inc-mall-crime",
  },
  {
    id: "n6",
    type: "system",
    title: "Trust score increased",
    snippet: "Community confirmed your last two reports. Score is now 92.",
    time: "1 hr ago",
    severity: "info",
    unread: false,
  },
];

export const profile = {
  name: "Maria Santos",
  handle: "@maria.calamba",
  role: "Community Responder",
  city: "Calamba City",
  trustScore: 92,
  reportsSubmitted: 18,
  confirmations: 41,
  streakDays: 7,
  badges: [
    { id: "b1", name: "First Responder", detail: "5 verified SOS reports" },
    { id: "b2", name: "Verified Citizen", detail: "Trust score above 85" },
    { id: "b3", name: "Flood Watch", detail: "Helped confirm 10 floods" },
    { id: "b4", name: "Night Watch", detail: "Active after 10 PM" },
  ],
};

export function getIncident(id: string) {
  return incidents.find((incident) => incident.id === id);
}

export function formatRelativeTime(iso: string) {
  const delta = Date.now() - new Date(iso).getTime();
  const minutes = Math.max(1, Math.round(delta / 60000));
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  return `${hours} hr ago`;
}
