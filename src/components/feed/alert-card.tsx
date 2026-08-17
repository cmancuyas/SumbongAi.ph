import Link from "next/link";
import { ChevronRight, Radio } from "lucide-react";

import { SeverityBadge } from "@/components/severity-badge";
import { TypeBadge } from "@/components/type-badge";
import { formatRelativeTime } from "@/lib/data";
import { incidentHref } from "@/lib/incident-href";
import type { Incident } from "@/lib/types";

export function AlertCard({ incident }: { incident: Incident }) {
  return (
    <Link
      href={incidentHref(incident.id)}
      className="block rounded-2xl border border-danger/35 bg-danger/10 p-3.5 unread-glow"
    >
      <div className="flex items-center justify-between gap-3">
        <TypeBadge type={incident.type} />
        <SeverityBadge severity={incident.severity} />
      </div>
      <p className="mt-2 text-[15px] leading-snug font-bold text-foreground">
        {incident.title}
      </p>
      <div className="mt-2 flex items-center justify-between text-[12px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Radio className="size-3 text-danger" />
          {incident.distanceKm.toFixed(1)} km · {formatRelativeTime(incident.reportedAt)}
        </span>
        <span className="inline-flex items-center font-semibold text-danger">
          Open alert
          <ChevronRight className="size-3.5" />
        </span>
      </div>
    </Link>
  );
}
