"use client";

import Link from "next/link";
import { ArrowLeft, MapPin, Radio } from "lucide-react";

import { LivePulse } from "@/components/realtime/live-pulse";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useRole } from "@/hooks/use-role";
import { useSosIncident } from "@/hooks/use-sos-incident";
import {
  nextSosStatus,
  SOS_STATUS_META,
  SOS_STATUS_ORDER,
  SOS_TYPE_META,
} from "@/lib/sos/constants";
import { cn } from "@/lib/utils";

export function SosLiveStatus({ id }: { id: string }) {
  const { incident, loading, error, updateStatus, live, refresh } = useSosIncident(id);
  const { isStaff } = useRole();

  if (loading && !incident) {
    return (
      <div className="px-4 pt-6">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-4 h-8 w-56" />
        <Skeleton className="mt-6 h-28 w-full rounded-2xl" />
        <div className="mt-6 space-y-3">
          <Skeleton className="h-16 w-full rounded-2xl" />
          <Skeleton className="h-16 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="px-4 pt-16 text-center">
        <h1 className="text-2xl font-bold">SOS not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error ?? "This emergency record is no longer available."}
        </p>
        <Link href="/sos" className="mt-6 inline-block text-sm font-semibold text-primary">
          File a new SOS
        </Link>
        <button
          type="button"
          className="mt-3 block w-full text-sm font-semibold text-muted-foreground"
          onClick={() => void refresh()}
        >
          Try again
        </button>
      </div>
    );
  }

  const meta = SOS_TYPE_META[incident.type];
  const current = SOS_STATUS_META[incident.status];
  const next = nextSosStatus(incident.status);

  return (
    <div className="px-4 pt-5 pb-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground"
      >
        <ArrowLeft className="size-4" />
        Home
      </Link>

      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="text-kicker">Live status</p>
        <LivePulse live={live} syncedAt={incident.updated_at} />
      </div>
      <div className="mt-2 flex items-center gap-2">
        <h1 className="text-[28px] font-bold tracking-tight">{meta.label} SOS</h1>
        <Badge variant={incident.status === "resolved" ? "success" : "danger"}>
          {current.label}
        </Badge>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{current.detail}</p>

      <section className="mt-5 rounded-[20px] border border-border bg-card p-4">
        <div className="flex items-start gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-danger/15 text-danger">
            <MapPin className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold">{incident.location_label}</p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              {incident.lat.toFixed(5)}, {incident.lng.toFixed(5)}
              {incident.accuracy_m
                ? ` · ±${Math.round(incident.accuracy_m)}m`
                : ""}
            </p>
          </div>
        </div>
        <p className="mt-4 inline-flex items-center gap-2 text-sm text-success">
          <Radio className="size-4" />
          {incident.notified_count} responder
          {incident.notified_count === 1 ? "" : "s"} notified
        </p>
      </section>

      <ol className="mt-6 space-y-3">
        {SOS_STATUS_ORDER.map((status, index) => {
          const reached =
            SOS_STATUS_ORDER.indexOf(incident.status) >= index;
          const active = incident.status === status;
          const event = incident.events.find((item) => item.status === status);

          return (
            <li key={status} className="flex gap-3" aria-current={active ? "step" : undefined}>
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "mt-1 size-3.5 rounded-full border-2",
                    reached
                      ? "border-primary bg-primary"
                      : "border-border bg-muted",
                    active && "glow-primary",
                  )}
                />
                {index < SOS_STATUS_ORDER.length - 1 ? (
                  <span
                    className={cn(
                      "mt-1 w-px flex-1",
                      reached ? "bg-primary/60" : "bg-border",
                    )}
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1 pb-4">
                <p className="text-sm font-semibold">
                  {SOS_STATUS_META[status].label}
                </p>
                <p className="text-xs text-muted-foreground">
                  {event?.detail ?? SOS_STATUS_META[status].detail}
                </p>
                {event ? (
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {new Date(event.created_at).toLocaleTimeString()}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>

      {isStaff && next ? (
        <Button
          size="xl"
          className="mt-2"
          onClick={() => void updateStatus(next)}
        >
          Mark {SOS_STATUS_META[next].label}
        </Button>
      ) : null}

      {incident.status === "resolved" ? (
        <Link
          href="/sos"
          className="mt-4 flex h-12 items-center justify-center rounded-2xl border border-border text-sm font-semibold"
        >
          File another SOS
        </Link>
      ) : null}
    </div>
  );
}
