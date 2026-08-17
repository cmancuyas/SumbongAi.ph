import { incidents } from "@/lib/data";
import type {
  Announcement,
  CommunityUpdate,
  EmergencyReport,
  FeedSection,
  HomeFeedData,
  LostFoundItem,
} from "@/lib/feed-types";

export const emergencyReports: EmergencyReport[] = [
  {
    id: "rep-rizal-fire",
    incidentId: "inc-rizal-fire",
    type: "fire",
    title: "Residential Fire on Rizal Ave",
    address: "Rizal Ave, Brgy. 1",
    reporter: "Maria Santos",
    reportedAt: "2026-08-16T16:48:00+08:00",
    status: "dispatched",
    distanceKm: 0.8,
    summary: "Visible flames from a two-storey house. Occupants evacuated.",
  },
  {
    id: "rep-crossing-flood",
    incidentId: "inc-crossing-flood",
    type: "flood",
    title: "Flash Flood at Crossing",
    address: "National Hwy, Crossing",
    reporter: "Jeepney driver",
    reportedAt: "2026-08-16T16:41:00+08:00",
    status: "verified",
    distanceKm: 1.2,
    summary: "Knee-deep water stalling traffic near the underpass.",
  },
  {
    id: "rep-bucal-wire",
    type: "accident",
    title: "Downed live wire after rain",
    address: "Bucal Proper, Calamba",
    reporter: "Anonymous citizen",
    reportedAt: "2026-08-16T16:22:00+08:00",
    status: "pending",
    distanceKm: 2.1,
    summary: "Sparking cable across the road. No injuries reported yet.",
  },
  {
    id: "rep-slex",
    incidentId: "inc-slex-accident",
    type: "accident",
    title: "Vehicular Accident on SLEX",
    address: "SLEX northbound, Canlubang",
    reporter: "Motorist",
    reportedAt: "2026-08-16T16:35:00+08:00",
    status: "verified",
    distanceKm: 2.4,
    summary: "Two-vehicle collision. One lane blocked.",
  },
];

export const communityUpdates: CommunityUpdate[] = [
  {
    id: "com-bucal-water",
    author: "Kuya Ren",
    neighborhood: "Bucal",
    postedAt: "2026-08-16T16:30:00+08:00",
    body: "Water is now waist-deep on the side street near the chapel. Avoid tricycles going downhill.",
    confirms: 18,
  },
  {
    id: "com-brgy1-rice",
    author: "Ate Liza",
    neighborhood: "Brgy. 1",
    postedAt: "2026-08-16T15:55:00+08:00",
    body: "Sharing extra rice packs and drinking water by the covered court until 8 PM.",
    confirms: 9,
  },
  {
    id: "com-canlubang-power",
    author: "Jun Dela Cruz",
    neighborhood: "Canlubang",
    postedAt: "2026-08-16T15:20:00+08:00",
    body: "Power keeps flickering near the industrial corridor. Check on elderly neighbors.",
    confirms: 6,
  },
];

export const lostFoundItems: LostFoundItem[] = [
  {
    id: "lf-backpack",
    status: "lost",
    title: "Black backpack on Crossing jeep",
    description: "Laptop sleeve and a blue umbrella inside. Last seen on a Calamba-Crossing jeep.",
    location: "Crossing terminal",
    postedAt: "2026-08-16T15:10:00+08:00",
    contactHint: "Message via SumbongAI",
  },
  {
    id: "lf-keys",
    status: "found",
    title: "House keys with red tag",
    description: "Found near the SM Calamba jeepney bay. Turned over to mall security.",
    location: "SM Calamba",
    postedAt: "2026-08-16T14:40:00+08:00",
    contactHint: "Mall security desk",
  },
  {
    id: "lf-aspin",
    status: "lost",
    title: "Brown aspin, answers to Bantay",
    description: "Male, medium size, blue collar. Last seen near Brgy. Real after the rain.",
    location: "Brgy. Real",
    postedAt: "2026-08-16T13:05:00+08:00",
    contactHint: "Call posted on community board",
  },
];

export const announcements: Announcement[] = [
  {
    id: "ann-rain",
    source: "CDRRMO Calamba",
    title: "Orange rainfall warning",
    body: "Expect flooding in Crossing, Bucal, and low-lying barangays through 10 PM. Avoid the underpass.",
    postedAt: "2026-08-16T16:05:00+08:00",
    priority: "urgent",
  },
  {
    id: "ann-rizal",
    source: "LGU Calamba",
    title: "Rizal Ave partial closure",
    body: "One lane closed for fire operations. Use National Highway as alternate route.",
    postedAt: "2026-08-16T16:50:00+08:00",
    priority: "urgent",
  },
  {
    id: "ann-bfp",
    source: "BFP Calamba",
    title: "Hotline reminder",
    body: "For structure fires call 911 or report in-app. Do not re-enter smoke-filled buildings.",
    postedAt: "2026-08-16T12:00:00+08:00",
    priority: "normal",
  },
];

export function getHomeFeedData(): HomeFeedData {
  return {
    nearby: [...incidents].sort((a, b) => a.distanceKm - b.distanceKm),
    emergency: emergencyReports,
    community: communityUpdates,
    lostFound: lostFoundItems,
    announcements,
  };
}

export async function fetchHomeFeed(): Promise<HomeFeedData> {
  return getHomeFeedData();
}

export const FEED_SECTIONS = [
  { key: "nearby", label: "Nearby" },
  { key: "emergency", label: "Reports" },
  { key: "announcements", label: "News" },
] as const satisfies { key: FeedSection; label: string }[];
