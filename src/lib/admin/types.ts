import type { ResponderKind } from "@/lib/respond/types";
import type { SosStatus, SosType } from "@/lib/sos/types";

export type UserRole = "citizen" | "responder" | "admin";

export const ACCOUNT_STATUSES = ["active", "suspended"] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const ANNOUNCEMENT_PRIORITIES = ["normal", "urgent"] as const;
export type AnnouncementPriority = (typeof ANNOUNCEMENT_PRIORITIES)[number];

export const PUBLISH_STATUSES = ["draft", "published"] as const;
export type PublishStatus = (typeof PUBLISH_STATUSES)[number];

export const BROADCAST_SEVERITIES = ["info", "warning", "critical"] as const;
export type BroadcastSeverity = (typeof BROADCAST_SEVERITIES)[number];

export const BROADCAST_AUDIENCES = ["all", "citizens", "responders"] as const;
export type BroadcastAudience = (typeof BROADCAST_AUDIENCES)[number];

export const BROADCAST_STATUSES = ["draft", "sent"] as const;
export type BroadcastStatus = (typeof BROADCAST_STATUSES)[number];

export const REPORT_STATUSES = ["pending", "verified", "dispatched", "rejected"] as const;
export type AdminReportStatus = (typeof REPORT_STATUSES)[number];

export type AdminActor = {
  id: string;
  name: string;
  role: "admin";
};

export type AdminCitizen = {
  id: string;
  full_name: string;
  mobile_number: string | null;
  location: string;
  role: UserRole;
  responder_kind: ResponderKind | null;
  account_status: AccountStatus;
  created_at: string;
};

export type AdminIncident = {
  id: string;
  type: SosType;
  status: SosStatus;
  title: string;
  location: string;
  lat: number;
  lng: number;
  reporter_name: string;
  assigned_responder_id: string | null;
  created_at: string;
  updated_at: string;
  response_minutes: number | null;
};

export type AdminAnnouncement = {
  id: string;
  title: string;
  body: string;
  source: string;
  priority: AnnouncementPriority;
  status: PublishStatus;
  author_id: string | null;
  barangay_id?: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminBroadcast = {
  id: string;
  title: string;
  body: string;
  severity: BroadcastSeverity;
  audience: BroadcastAudience;
  status: BroadcastStatus;
  reach_count: number;
  author_id: string | null;
  sent_at: string | null;
  created_at: string;
};

export type AdminReport = {
  id: string;
  type: SosType;
  title: string;
  address: string;
  summary: string;
  reporter_name: string;
  reporter_id: string | null;
  status: AdminReportStatus;
  incident_id: string | null;
  created_at: string;
};

export type DashboardMetrics = {
  incidentsToday: number;
  activeResponders: number;
  averageResponseMinutes: number | null;
  resolvedCases: number;
  resolvedToday: number;
  pendingReports: number;
  liveBroadcasts: number;
};

export type AnalyticsPoint = {
  date: string;
  label: string;
  count: number;
};

export type AnalyticsPayload = {
  metrics: DashboardMetrics;
  byType: { type: SosType; count: number }[];
  byStatus: { status: SosStatus; count: number }[];
  trend: AnalyticsPoint[];
  byBarangay: { location: string; count: number }[];
  reports: { status: AdminReportStatus; count: number }[];
};

export type OverviewPayload = {
  metrics: DashboardMetrics;
  incidents: AdminIncident[];
  broadcasts: AdminBroadcast[];
  reports: AdminReport[];
  announcements: AdminAnnouncement[];
};

export function isAccountStatus(value: string): value is AccountStatus {
  return (ACCOUNT_STATUSES as readonly string[]).includes(value);
}

export function isAnnouncementPriority(value: string): value is AnnouncementPriority {
  return (ANNOUNCEMENT_PRIORITIES as readonly string[]).includes(value);
}

export function isPublishStatus(value: string): value is PublishStatus {
  return (PUBLISH_STATUSES as readonly string[]).includes(value);
}

export function isBroadcastSeverity(value: string): value is BroadcastSeverity {
  return (BROADCAST_SEVERITIES as readonly string[]).includes(value);
}

export function isBroadcastAudience(value: string): value is BroadcastAudience {
  return (BROADCAST_AUDIENCES as readonly string[]).includes(value);
}

export function isAdminReportStatus(value: string): value is AdminReportStatus {
  return (REPORT_STATUSES as readonly string[]).includes(value);
}
