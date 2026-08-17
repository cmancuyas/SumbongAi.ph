"use client";

import Link from "next/link";
import { Activity, ExternalLink, MapPin, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/data";
import { ALERT_META, DAMAGE_META, FELT_INTENSITY_META } from "@/lib/quake/constants";
import type {
  Earthquake,
  EarthquakeDamageReport,
  EarthquakeReport,
} from "@/lib/quake/types";

export function QuakeDetailsPanel({
  earthquake,
  report,
  damage,
  onClose,
}: {
  earthquake?: Earthquake | null;
  report?: EarthquakeReport | null;
  damage?: EarthquakeDamageReport | null;
  onClose: () => void;
}) {
  return (
    <article className="rounded-[20px] border border-border bg-card/95 p-4 shadow-lg backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <div>
          {earthquake ? (
            <>
              <p className="text-kicker">Official epicenter</p>
              <h3 className="mt-1 text-lg font-bold">M{earthquake.magnitude.toFixed(1)}</h3>
            </>
          ) : report ? (
            <>
              <p className="text-kicker">Citizen intensity</p>
              <h3 className="mt-1 text-lg font-bold">
                {FELT_INTENSITY_META[report.intensity].label}
              </h3>
            </>
          ) : damage ? (
            <>
              <p className="text-kicker">Damage report</p>
              <h3 className="mt-1 text-lg font-bold">{DAMAGE_META[damage.damage].label}</h3>
            </>
          ) : (
            <h3 className="text-lg font-bold">Earthquake</h3>
          )}
        </div>
        <Button size="icon" variant="ghost" onClick={onClose} aria-label="Close">
          <X className="size-5" />
        </Button>
      </div>

      {earthquake ? (
        <>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge
              className="border-transparent text-white"
              style={{ backgroundColor: ALERT_META[earthquake.alert_level].color }}
            >
              {ALERT_META[earthquake.alert_level].label}
            </Badge>
            <Badge variant="outline">{earthquake.source.toUpperCase()}</Badge>
            <Badge variant="secondary">
              {earthquake.depth_km != null ? `${Math.round(earthquake.depth_km)} km deep` : "Depth unknown"}
            </Badge>
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-[13px] text-muted-foreground">
            <MapPin className="mt-0.5 size-3.5 shrink-0" />
            {earthquake.location_label}
          </p>
          <p className="mt-2 text-[12px] text-muted-foreground">
            {formatRelativeTime(earthquake.occurred_at)} · {earthquake.felt_count} felt ·{" "}
            {earthquake.damage_count} damage
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              href={`/quake/${earthquake.id}`}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border text-sm font-semibold"
            >
              <Activity className="size-4" />
              Details
            </Link>
            {earthquake.bulletin_url ? (
              <a
                href={earthquake.bulletin_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground"
              >
                <ExternalLink className="size-4" />
                Bulletin
              </a>
            ) : null}
          </div>
        </>
      ) : null}

      {report ? (
        <>
          <p className="mt-3 text-sm leading-6">{report.description}</p>
          <p className="mt-2 flex items-start gap-1.5 text-[13px] text-muted-foreground">
            <MapPin className="mt-0.5 size-3.5 shrink-0" />
            {report.location_label}
          </p>
          <p className="mt-2 text-[12px] text-muted-foreground">
            {formatRelativeTime(report.created_at)}
          </p>
        </>
      ) : null}

      {damage ? (
        <>
          <p className="mt-3 text-sm leading-6">{damage.description || DAMAGE_META[damage.damage].detail}</p>
          <p className="mt-2 flex items-start gap-1.5 text-[13px] text-muted-foreground">
            <MapPin className="mt-0.5 size-3.5 shrink-0" />
            {damage.location_label}
          </p>
        </>
      ) : null}
    </article>
  );
}
