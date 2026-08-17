"use client";

import { CheckCircle2, Clock3, Siren, Users } from "lucide-react";

import { MetricCard } from "@/components/admin/metric-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminFetch } from "@/hooks/use-admin-api";
import { formatMinutes } from "@/lib/admin/time";
import type { AnalyticsPayload } from "@/lib/admin/types";
import { SOS_STATUS_META, SOS_TYPE_META } from "@/lib/sos/constants";
import { cn } from "@/lib/utils";

export function AnalyticsPanel() {
  const { data, loading, error } = useAdminFetch<{ analytics: AnalyticsPayload }>(
    "/api/admin/analytics",
  );

  if (loading && !data) {
    return <Skeleton className="h-64 rounded-[20px]" />;
  }

  if (error || !data) {
    return <p className="text-sm text-danger">{error ?? "Analytics unavailable"}</p>;
  }

  const { analytics } = data;
  const maxType = Math.max(1, ...analytics.byType.map((row) => row.count));
  const maxTrend = Math.max(1, ...analytics.trend.map((row) => row.count));
  const maxPlace = Math.max(1, ...analytics.byBarangay.map((row) => row.count));

  return (
    <div>
      <p className="text-kicker">Operations intel</p>
      <h2 className="mt-1 text-[28px] font-bold tracking-tight">Analytics</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Seven-day volume, type mix, and barangay hotspots for Calamba dispatch.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Incidents Today"
          value={String(analytics.metrics.incidentsToday)}
          icon={Siren}
          tone="danger"
        />
        <MetricCard
          label="Active Responders"
          value={String(analytics.metrics.activeResponders)}
          icon={Users}
          tone="success"
        />
        <MetricCard
          label="Average Response Time"
          value={formatMinutes(analytics.metrics.averageResponseMinutes)}
          icon={Clock3}
          tone="warning"
        />
        <MetricCard
          label="Resolved Cases"
          value={String(analytics.metrics.resolvedCases)}
          detail={`${analytics.metrics.resolvedToday} today`}
          icon={CheckCircle2}
          tone="primary"
        />
      </div>

      <section className="mt-6 rounded-[20px] border border-white/6 bg-card p-4">
        <h3 className="text-sm font-semibold">7-day incident volume</h3>
        <div className="mt-4 flex h-36 items-end gap-2">
          {analytics.trend.map((point) => (
            <div key={point.date} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-28 w-full items-end rounded-lg bg-muted/40">
                <div
                  className="w-full rounded-lg bg-primary"
                  style={{ height: `${(point.count / maxTrend) * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-muted-foreground">{point.label}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-[20px] border border-white/6 bg-card p-4">
          <h3 className="text-sm font-semibold">By type</h3>
          <div className="mt-3 space-y-3">
            {analytics.byType.map((row) => (
              <BarRow
                key={row.type}
                label={SOS_TYPE_META[row.type].label}
                value={row.count}
                max={maxType}
                color={SOS_TYPE_META[row.type].color}
              />
            ))}
          </div>
        </section>

        <section className="rounded-[20px] border border-white/6 bg-card p-4">
          <h3 className="text-sm font-semibold">By status</h3>
          <div className="mt-3 space-y-3">
            {analytics.byStatus.map((row) => (
              <BarRow
                key={row.status}
                label={SOS_STATUS_META[row.status].label}
                value={row.count}
                max={Math.max(1, ...analytics.byStatus.map((item) => item.count))}
              />
            ))}
          </div>
        </section>
      </div>

      <section className="mt-4 rounded-[20px] border border-white/6 bg-card p-4">
        <h3 className="text-sm font-semibold">Hotspots</h3>
        <div className="mt-3 space-y-3">
          {analytics.byBarangay.map((row) => (
            <BarRow key={row.location} label={row.location} value={row.count} max={maxPlace} />
          ))}
        </div>
      </section>
    </div>
  );
}

function BarRow({
  label,
  value,
  max,
  color,
}: {
  label: string;
  value: number;
  max: number;
  color?: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold tabular-nums">{value}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full bg-primary")}
          style={{
            width: `${Math.max(4, (value / max) * 100)}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
}
