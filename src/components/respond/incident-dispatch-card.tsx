"use client";

import {
  Check,
  Clock3,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";

import { SeverityBadge } from "@/components/severity-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  formatIncidentClock,
  isPriorityForUnit,
} from "@/lib/respond/constants";
import type { DispatchAction, ResponderIncident, ResponderKind } from "@/lib/respond/types";
import { SOS_STATUS_META, SOS_TYPE_META } from "@/lib/sos/constants";
import { formatRelativeTime } from "@/lib/data";
import { cn } from "@/lib/utils";

export function IncidentDispatchCard({
  incident,
  unit,
  pending = false,
  onAction,
}: {
  incident: ResponderIncident;
  unit: ResponderKind;
  pending?: boolean;
  onAction: (action: DispatchAction) => void;
}) {
  const meta = SOS_TYPE_META[incident.type];
  const accepted = incident.myAction === "accepted";
  const priority = isPriorityForUnit(incident.type, unit);

  return (
    <article className="rounded-[20px] border border-white/6 bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <span
          className="inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[10px] font-bold tracking-[0.14em] uppercase"
          style={{
            color: meta.color,
            borderColor: `${meta.color}66`,
            backgroundColor: `${meta.color}14`,
          }}
        >
          {meta.label}
        </span>
        <div className="flex items-center gap-2">
          {priority ? (
            <Badge variant="danger" size="sm">
              Your unit
            </Badge>
          ) : null}
          <SeverityBadge severity={incident.severity} />
        </div>
      </div>

      <h3 className="mt-3 text-[17px] leading-snug font-bold text-white">
        {incident.title}
      </h3>

      <p className="mt-2 flex items-start gap-1.5 text-[13px] text-muted-foreground">
        <MapPin className="mt-0.5 size-3.5 shrink-0" />
        <span>{incident.location}</span>
      </p>

      <div className="mt-2 flex items-center justify-between gap-3 text-[12px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Clock3 className="size-3.5" />
          {formatIncidentClock(incident.timestamp)}
          <span className="text-white/35">·</span>
          {formatRelativeTime(incident.timestamp)}
        </span>
        <Badge variant={incident.status === "reported" ? "warning" : "info"} size="sm">
          {SOS_STATUS_META[incident.status].label}
        </Badge>
      </div>

      <section className="mt-3 flex items-center gap-3 rounded-2xl border border-white/6 bg-surface/70 px-3 py-2.5">
        <div className="flex size-9 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <UserRound className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-white">{incident.reporter.name}</p>
          <p className="text-[11px] text-muted-foreground">Reporter</p>
        </div>
        {incident.reporter.mobile ? (
          <a
            href={`tel:${incident.reporter.mobile.replace(/\s+/g, "")}`}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary"
          >
            <Phone className="size-3.5" />
            {incident.reporter.mobile}
          </a>
        ) : (
          <span className="text-[11px] text-muted-foreground">No mobile</span>
        )}
      </section>

      {accepted ? (
        <p className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-success">
          <ShieldCheck className="size-3.5" />
          You accepted this incident
        </p>
      ) : null}

      <div className={cn("mt-3 grid grid-cols-2 gap-2", pending && "opacity-70")}>
        <Button
          variant="success"
          disabled={pending || accepted}
          onClick={() => onAction("accept")}
        >
          <Check className="size-4" />
          {accepted ? "Accepted" : "Accept"}
        </Button>
        <Button
          variant="destructive"
          disabled={pending || accepted}
          onClick={() => {
            if (window.confirm("Reject this incident from your queue?")) {
              onAction("reject");
            }
          }}
        >
          <X className="size-4" />
          Reject
        </Button>
        <Button
          variant="primary"
          disabled={pending}
          onClick={() => onAction("navigate")}
        >
          <Navigation className="size-4" />
          Navigate
        </Button>
        <Button
          variant="warning"
          disabled={pending || !accepted}
          onClick={() => {
            if (window.confirm("Mark this incident resolved?")) {
              onAction("resolve");
            }
          }}
        >
          Resolve
        </Button>
      </div>
    </article>
  );
}
