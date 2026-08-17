import { lastNDateKeys, manilaDateKey, startOfManilaDay, trendLabel } from "@/lib/admin/time";
import {
  REPORT_STATUSES,
  type AdminBroadcast,
  type AdminCitizen,
  type AdminIncident,
  type AdminReport,
  type AnalyticsPayload,
  type DashboardMetrics,
} from "@/lib/admin/types";
import { SOS_STATUSES, SOS_TYPES, type SosStatusEvent } from "@/lib/sos/types";

export function responseMinutes(events: SosStatusEvent[]) {
  const reported = events.find((event) => event.status === "reported");
  const responded = events.find(
    (event) => event.status === "assigned" || event.status === "en_route",
  );
  if (!reported || !responded) return null;
  const minutes =
    (new Date(responded.created_at).getTime() - new Date(reported.created_at).getTime()) /
    60_000;
  return minutes >= 0 ? minutes : null;
}

export function computeMetrics(
  incidents: AdminIncident[],
  citizens: AdminCitizen[],
  reports: AdminReport[],
  broadcasts: AdminBroadcast[],
): DashboardMetrics {
  const today = manilaDateKey();
  const todayStart = startOfManilaDay().getTime();
  const todays = incidents.filter(
    (row) => new Date(row.created_at).getTime() >= todayStart || manilaDateKey(row.created_at) === today,
  );
  const resolvedToday = incidents.filter(
    (row) =>
      row.status === "resolved" &&
      (manilaDateKey(row.updated_at) === today || manilaDateKey(row.created_at) === today),
  );
  const samples = incidents
    .map((row) => row.response_minutes)
    .filter((value): value is number => value != null);
  const averageResponseMinutes =
    samples.length === 0
      ? null
      : samples.reduce((sum, value) => sum + value, 0) / samples.length;

  return {
    incidentsToday: todays.length,
    activeResponders: citizens.filter(
      (row) => row.role === "responder" && row.account_status === "active",
    ).length,
    averageResponseMinutes,
    resolvedCases: incidents.filter((row) => row.status === "resolved").length,
    resolvedToday: resolvedToday.length,
    pendingReports: reports.filter((row) => row.status === "pending").length,
    liveBroadcasts: broadcasts.filter((row) => row.status === "sent").length,
  };
}

export function computeAnalytics(
  incidents: AdminIncident[],
  reports: AdminReport[],
  metrics: DashboardMetrics,
): AnalyticsPayload {
  const byType = SOS_TYPES.map((type) => ({
    type,
    count: incidents.filter((row) => row.type === type).length,
  }));
  const byStatus = SOS_STATUSES.map((status) => ({
    status,
    count: incidents.filter((row) => row.status === status).length,
  }));
  const keys = lastNDateKeys(7);
  const trend = keys.map((date) => ({
    date,
    label: trendLabel(date),
    count: incidents.filter((row) => manilaDateKey(row.created_at) === date).length,
  }));

  const places = new Map<string, number>();
  for (const incident of incidents) {
    const location = incident.location.split(",")[0]?.trim() || "Calamba";
    places.set(location, (places.get(location) ?? 0) + 1);
  }
  const byBarangay = [...places.entries()]
    .map(([location, count]) => ({ location, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    metrics,
    byType,
    byStatus,
    trend,
    byBarangay,
    reports: REPORT_STATUSES.map((status) => ({
      status,
      count: reports.filter((row) => row.status === status).length,
    })),
  };
}
