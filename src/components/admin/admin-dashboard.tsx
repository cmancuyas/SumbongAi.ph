"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CheckCircle2, Clock3, Radio, Siren, Users } from "lucide-react";

import { MetricCard } from "@/components/admin/metric-card";
import { LivePulse } from "@/components/realtime/live-pulse";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminFetch } from "@/hooks/use-admin-api";
import { useRealtimeRefresh } from "@/hooks/use-realtime-refresh";
import { useRealtimeStatus } from "@/hooks/use-realtime-status";
import { ALL_REALTIME_EVENTS } from "@/lib/realtime/events";
import { formatMinutes } from "@/lib/admin/time";
import type { AdminActor, OverviewPayload } from "@/lib/admin/types";
import { formatRelativeTime } from "@/lib/data";
import { SOS_STATUS_META, SOS_TYPE_META } from "@/lib/sos/constants";

export function AdminDashboard() {
  const { live } = useRealtimeStatus();
  const { data, loading, error, reload } = useAdminFetch<{
    overview: OverviewPayload;
    actor: AdminActor;
  }>("/api/admin/overview");

  useRealtimeRefresh(ALL_REALTIME_EVENTS, reload);

  useEffect(() => {
    const timer = window.setInterval(
      () => {
        void reload().catch(() => undefined);
      },
      live ? 45000 : 8000,
    );
    return () => window.clearInterval(timer);
  }, [live, reload]);

  if (loading && !data) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-32 rounded-[20px]" />
        <Skeleton className="h-32 rounded-[20px]" />
        <Skeleton className="h-32 rounded-[20px]" />
        <Skeleton className="h-32 rounded-[20px]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-[20px] border border-danger/30 bg-danger/10 p-6 text-center">
        <p className="font-semibold">Dashboard unavailable</p>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        <Button className="mt-4" onClick={() => void reload()}>
          Retry
        </Button>
      </div>
    );
  }

  const { metrics, incidents, broadcasts, reports } = data.overview;

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-kicker">Calamba City · Brgy. command</p>
          <h2 className="mt-1 text-[28px] font-bold tracking-tight">Overview</h2>
        </div>
        <LivePulse live={live} />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Signed in as {data.actor.name}. Metrics update live as incidents change.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Incidents Today"
          value={String(metrics.incidentsToday)}
          detail={`${metrics.pendingReports} reports still pending review`}
          icon={Siren}
          tone="danger"
        />
        <MetricCard
          label="Active Responders"
          value={String(metrics.activeResponders)}
          detail="Units currently on the roster"
          icon={Users}
          tone="success"
        />
        <MetricCard
          label="Average Response Time"
          value={formatMinutes(metrics.averageResponseMinutes)}
          detail="Reported to first assignment"
          icon={Clock3}
          tone="warning"
        />
        <MetricCard
          label="Resolved Cases"
          value={String(metrics.resolvedCases)}
          detail={`${metrics.resolvedToday} closed today`}
          icon={CheckCircle2}
          tone="primary"
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-[20px] border border-white/6 bg-card p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Latest incidents</h3>
            <Link href="/admin/incidents" className="text-xs font-semibold text-primary">
              Manage
            </Link>
          </div>
          <div className="mt-3 space-y-3">
            {incidents.map((incident) => (
              <div key={incident.id} className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">{incident.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {SOS_TYPE_META[incident.type].label} · {incident.location}
                  </p>
                </div>
                <Badge variant={incident.status === "resolved" ? "success" : "warning"}>
                  {SOS_STATUS_META[incident.status].label}
                </Badge>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[20px] border border-white/6 bg-card p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Emergency broadcasts</h3>
            <Link href="/admin/broadcasts" className="text-xs font-semibold text-primary">
              Send
            </Link>
          </div>
          <div className="mt-3 space-y-3">
            {broadcasts.map((item) => (
              <div key={item.id} className="flex items-start gap-3">
                <Radio className="mt-0.5 size-4 text-danger" />
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.status === "sent"
                      ? `${item.reach_count} reached · ${formatRelativeTime(item.sent_at ?? item.created_at)}`
                      : "Draft"}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-white/6 pt-3">
            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              Incoming reports
            </p>
            {reports.map((report) => (
              <p key={report.id} className="mt-2 text-sm">
                {report.title}
                <span className="ml-2 text-xs text-muted-foreground">{report.status}</span>
              </p>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
