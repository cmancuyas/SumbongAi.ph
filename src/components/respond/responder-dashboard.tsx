"use client";

import { Radio, RefreshCcw } from "lucide-react";

import { LivePulse } from "@/components/realtime/live-pulse";
import { IncidentDispatchCard } from "@/components/respond/incident-dispatch-card";
import { UnitSwitcher } from "@/components/respond/unit-switcher";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useResponderDashboard } from "@/hooks/use-responder-dashboard";
import { RESPONDER_KIND_META } from "@/lib/respond/constants";

export function ResponderDashboard() {
  const dash = useResponderDashboard();
  const unit = RESPONDER_KIND_META[dash.kind];

  return (
    <div className="px-4 pt-6 pb-4">
      <header>
        <div className="flex items-center justify-between gap-3">
          <p className="text-kicker">Responder command</p>
          <LivePulse live={dash.live} syncedAt={dash.syncedAt} />
        </div>
        <h1 className="mt-1 text-[28px] font-bold tracking-tight text-white">
          Active Incidents
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {dash.actor?.name ?? "Calamba dispatch"} · {unit.label}
        </p>
      </header>

      <div className="mt-5">
        <UnitSwitcher
          value={dash.kind}
          onChange={dash.setKind}
          locked={Boolean(dash.actor?.responderKind)}
        />
      </div>

      {dash.error ? (
        <p role="alert" className="mt-4 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {dash.error}
        </p>
      ) : null}

      {dash.loading && dash.incidents.length === 0 ? (
        <div className="mt-5 space-y-3">
          <Skeleton className="h-48 w-full rounded-[20px]" />
          <Skeleton className="h-48 w-full rounded-[20px]" />
        </div>
      ) : null}

      {!dash.loading && dash.incidents.length === 0 ? (
        <div className="mt-5 flex flex-col items-center rounded-[20px] border border-border bg-card px-5 py-12 text-center">
          <Radio className="size-6 text-success" />
          <h2 className="mt-4 text-base font-semibold">Queue is clear</h2>
          <p className="mt-2 max-w-[240px] text-sm text-muted-foreground">
            No active incidents for dispatch. New SOS reports will appear here live.
          </p>
          <Button
            variant="secondary"
            className="mt-5"
            onClick={() => void dash.refresh()}
          >
            <RefreshCcw className="size-4" />
            Refresh
          </Button>
        </div>
      ) : null}

      {dash.priority.length > 0 ? (
        <section className="mt-5 space-y-3">
          <p className="text-[12px] font-semibold tracking-wide text-danger uppercase">
            Priority for {unit.short}
          </p>
          {dash.priority.map((incident) => (
            <IncidentDispatchCard
              key={incident.id}
              incident={incident}
              unit={dash.kind}
              pending={dash.pendingId === incident.id}
              onAction={(action) => void dash.act(incident.id, action)}
            />
          ))}
        </section>
      ) : null}

      {dash.other.length > 0 ? (
        <section className="mt-5 space-y-3">
          <p className="text-[12px] font-semibold tracking-wide text-muted-foreground uppercase">
            Other active
          </p>
          {dash.other.map((incident) => (
            <IncidentDispatchCard
              key={incident.id}
              incident={incident}
              unit={dash.kind}
              pending={dash.pendingId === incident.id}
              onAction={(action) => void dash.act(incident.id, action)}
            />
          ))}
        </section>
      ) : null}
    </div>
  );
}
