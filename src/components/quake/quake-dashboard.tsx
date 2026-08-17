"use client";

import Link from "next/link";
import { Activity, ArrowLeft, RefreshCcw, Siren, TriangleAlert, Waves } from "lucide-react";

import { MetricCard } from "@/components/admin/metric-card";
import { LivePulse } from "@/components/realtime/live-pulse";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuakeAnalytics } from "@/hooks/use-quake-analytics";
import { useRealtimeStatus } from "@/hooks/use-realtime-status";
import { formatRelativeTime } from "@/lib/data";
import { ALERT_META, DAMAGE_META, FELT_INTENSITY_META } from "@/lib/quake/constants";

export function QuakeDashboard() {
  const { live } = useRealtimeStatus();
  const { analytics, status, reload } = useQuakeAnalytics();
  const maxIntensity = Math.max(1, ...(analytics?.byIntensity.map((row) => row.count) ?? [1]));
  const maxDamage = Math.max(1, ...(analytics?.byDamage.map((row) => row.count) ?? [1]));
  const maxTrend = Math.max(
    1,
    ...(analytics?.trend.map((row) => Math.max(row.official, row.felt)) ?? [1]),
  );

  return (
    <div className="px-4 pt-5 pb-8">
      <Link href="/quake" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground">
        <ArrowLeft className="size-4" />
        Seismic map
      </Link>

      <header className="mt-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-kicker">Live seismic intel</p>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight">Earthquake dashboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Official PHIVOLCS/USGS events plus citizen intensity and damage, updating without refresh.
          </p>
        </div>
        <LivePulse live={live} />
      </header>

      <div className="mt-4 flex gap-2">
        <Button variant="outline" size="sm" onClick={() => void reload()}>
          <RefreshCcw className="size-3.5" />
          Refresh
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void fetch("/api/earthquakes/sync", { method: "POST" }).then(() => reload())}
        >
          Sync feeds
        </Button>
      </div>

      {status === "error" || !analytics ? (
        <p className="mt-6 text-sm text-danger">Analytics unavailable.</p>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <MetricCard
              label="Official 24h"
              value={String(analytics.official24h)}
              detail={`${analytics.official7d} this week`}
              icon={Activity}
              tone="warning"
            />
            <MetricCard
              label="Max M (7d)"
              value={analytics.maxMagnitude7d ? analytics.maxMagnitude7d.toFixed(1) : "—"}
              icon={Siren}
              tone="danger"
            />
            <MetricCard
              label="Felt 24h"
              value={String(analytics.felt24h)}
              icon={Waves}
              tone="primary"
            />
            <MetricCard
              label="Damage 24h"
              value={String(analytics.damage24h)}
              icon={TriangleAlert}
              tone="warning"
            />
          </div>

          {analytics.latest ? (
            <Link
              href={`/quake/${analytics.latest.id}`}
              className="mt-5 block rounded-[20px] border border-warning/30 bg-warning/10 p-4"
            >
              <p className="text-[11px] font-semibold tracking-wide text-warning uppercase">
                Latest official event
              </p>
              <p className="mt-1 text-lg font-bold">
                M{analytics.latest.magnitude.toFixed(1)} · {ALERT_META[analytics.latest.alert_level].label}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{analytics.latest.location_label}</p>
              <p className="mt-2 text-[12px] text-muted-foreground">
                {formatRelativeTime(analytics.latest.occurred_at)} · {analytics.latest.source.toUpperCase()}
              </p>
            </Link>
          ) : null}

          <section className="mt-5 rounded-[20px] border border-border bg-card p-4">
            <h2 className="text-sm font-semibold">7-day official vs felt</h2>
            <div className="mt-4 flex h-36 items-end gap-2">
              {analytics.trend.map((point) => (
                <div key={point.date} className="flex flex-1 flex-col items-center gap-2">
                  <div className="flex h-28 w-full items-end gap-0.5 rounded-lg bg-muted/40 px-0.5">
                    <div
                      className="flex-1 rounded-sm bg-warning"
                      style={{ height: `${(point.official / maxTrend) * 100}%` }}
                    />
                    <div
                      className="flex-1 rounded-sm bg-primary"
                      style={{ height: `${(point.felt / maxTrend) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-muted-foreground">{point.label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-5 rounded-[20px] border border-border bg-card p-4">
            <h2 className="text-sm font-semibold">Intensity mix</h2>
            <div className="mt-3 space-y-2">
              {analytics.byIntensity.map((row) => (
                <div key={row.key}>
                  <div className="mb-1 flex justify-between text-[12px]">
                    <span>{FELT_INTENSITY_META[row.key].label}</span>
                    <span className="text-muted-foreground">{row.count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(row.count / maxIntensity) * 100}%`,
                        backgroundColor: FELT_INTENSITY_META[row.key].color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-5 rounded-[20px] border border-border bg-card p-4">
            <h2 className="text-sm font-semibold">Damage mix</h2>
            <div className="mt-3 space-y-2">
              {analytics.byDamage.map((row) => (
                <div key={row.key}>
                  <div className="mb-1 flex justify-between text-[12px]">
                    <span>{DAMAGE_META[row.key].label}</span>
                    <span className="text-muted-foreground">{row.count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(row.count / maxDamage) * 100}%`,
                        backgroundColor: DAMAGE_META[row.key].color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-5">
            <h2 className="text-sm font-semibold">Official alerts</h2>
            <div className="mt-3 space-y-2">
              {analytics.alerts.length === 0 ? (
                <p className="text-sm text-muted-foreground">No watch/advisory/warning events this week.</p>
              ) : (
                analytics.alerts.map((quake) => (
                  <Link
                    key={quake.id}
                    href={`/quake/${quake.id}`}
                    className="block rounded-[20px] border border-border bg-card p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold">M{quake.magnitude.toFixed(1)}</p>
                      <Badge
                        className="border-transparent text-white"
                        style={{ backgroundColor: ALERT_META[quake.alert_level].color }}
                      >
                        {ALERT_META[quake.alert_level].label}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{quake.location_label}</p>
                    <p className="mt-1 text-[12px] text-muted-foreground">
                      {formatRelativeTime(quake.occurred_at)} · {quake.felt_count} felt
                    </p>
                  </Link>
                ))
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
