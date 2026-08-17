import Link from "next/link";
import { ChevronRight, MapPin, Radio } from "lucide-react";

import { DarkMap } from "@/components/dark-map";
import { SeverityBadge } from "@/components/severity-badge";
import { TypeBadge } from "@/components/type-badge";
import { formatRelativeTime } from "@/lib/data";
import { incidentHref } from "@/lib/incident-href";
import type { Incident } from "@/lib/types";
import { cn } from "@/lib/utils";

export function IncidentCard({
  incident,
  compact = false,
  showMap = false,
}: {
  incident: Incident;
  compact?: boolean;
  showMap?: boolean;
}) {
  return (
    <Link
      href={incidentHref(incident.id)}
      className={cn(
        "block rounded-[20px] border border-white/6 bg-card p-4",
        compact && "p-3.5",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <TypeBadge type={incident.type} />
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <span>{formatRelativeTime(incident.reportedAt)}</span>
          <SeverityBadge severity={incident.severity} />
        </div>
      </div>

      <div className={cn("mt-3 flex gap-3", showMap && "items-start")}>
        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] leading-snug font-bold text-white">
            {incident.title}
          </h3>
          <p className="mt-1.5 flex items-start gap-1.5 text-[13px] text-muted-foreground">
            <MapPin className="mt-0.5 size-3.5 shrink-0" />
            <span>{incident.address}</span>
          </p>
          <div className="mt-3 flex items-center justify-between text-[12px] text-muted-foreground">
            <span>{incident.distanceKm.toFixed(1)} km</span>
            <span className="inline-flex items-center gap-1 font-semibold text-primary">
              {showMap ? "View Live Intel" : "Live Feed"}
              <ChevronRight className="size-3.5" />
            </span>
          </div>
        </div>

        {showMap ? (
          <div className="relative h-[72px] w-[72px] overflow-hidden rounded-2xl border border-white/8">
            <DarkMap
              incidents={[incident]}
              selectedId={incident.id}
              showUser={false}
              className="size-full"
            />
            <Radio className="absolute right-1.5 bottom-1.5 size-3 text-danger" />
          </div>
        ) : null}
      </div>
    </Link>
  );
}
