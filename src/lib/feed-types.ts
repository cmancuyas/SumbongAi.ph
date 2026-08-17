import type { Incident, IncidentType } from "@/lib/types";

export type FeedSection =
  | "nearby"
  | "emergency"
  | "community"
  | "lost-found"
  | "announcements";

export type ReportStatus = "pending" | "verified" | "dispatched";

export type EmergencyReport = {
  id: string;
  incidentId?: string;
  type: IncidentType;
  title: string;
  address: string;
  reporter: string;
  reportedAt: string;
  status: ReportStatus;
  distanceKm: number;
  summary: string;
};

export type CommunityUpdate = {
  id: string;
  author: string;
  neighborhood: string;
  postedAt: string;
  body: string;
  confirms: number;
};

export type LostFoundItem = {
  id: string;
  status: "lost" | "found";
  title: string;
  description: string;
  location: string;
  postedAt: string;
  contactHint: string;
};

export type Announcement = {
  id: string;
  source: string;
  title: string;
  body: string;
  postedAt: string;
  priority: "normal" | "urgent";
};

export type HomeFeedData = {
  nearby: Incident[];
  emergency: EmergencyReport[];
  community: CommunityUpdate[];
  lostFound: LostFoundItem[];
  announcements: Announcement[];
};
