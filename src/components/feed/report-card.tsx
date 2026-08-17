import Link from "next/link";
import { ChevronRight, MapPin, UserRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { TypeBadge } from "@/components/type-badge";
import { formatRelativeTime } from "@/lib/data";
import { incidentHref } from "@/lib/incident-href";
import type { EmergencyReport } from "@/lib/feed-types";

const statusVariant = {
  pending: "warning",
  verified: "success",
  dispatched: "danger",
} as const;

export function ReportCard({ report }: { report: EmergencyReport }) {
  const href = report.incidentId ? incidentHref(report.incidentId) : "/sos";

  return (
    <Link
      href={href}
      className="block rounded-[20px] border border-border bg-card p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <TypeBadge type={report.type} />
        <Badge variant={statusVariant[report.status]}>{report.status}</Badge>
      </div>
      <h3 className="mt-3 text-[17px] leading-snug font-bold">{report.title}</h3>
      <p className="mt-1.5 text-[13px] leading-5 text-muted-foreground">
        {report.summary}
      </p>
      <p className="mt-2 flex items-center gap-1.5 text-[13px] text-muted-foreground">
        <MapPin className="size-3.5" />
        {report.address}
      </p>
      <div className="mt-3 flex items-center justify-between text-[12px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <UserRound className="size-3.5" />
          {report.reporter} · {formatRelativeTime(report.reportedAt)}
        </span>
        <span className="inline-flex items-center font-semibold text-primary">
          {report.distanceKm.toFixed(1)} km
          <ChevronRight className="size-3.5" />
        </span>
      </div>
    </Link>
  );
}
