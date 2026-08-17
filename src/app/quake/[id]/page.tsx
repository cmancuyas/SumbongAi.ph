"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatRelativeTime } from "@/lib/data";
import { ALERT_META, DAMAGE_META, FELT_INTENSITY_META } from "@/lib/quake/constants";
import type { EarthquakeDetail } from "@/lib/quake/types";
import { useQuakeRealtime } from "@/hooks/use-quake-realtime";

export default function EarthquakeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [quake, setQuake] = useState<EarthquakeDetail | null>(null);

  const load = useCallback(async () => {
    const response = await fetch(`/api/earthquakes/${id}`, { cache: "no-store" });
    const payload = (await response.json()) as { earthquake?: EarthquakeDetail };
    setQuake(payload.earthquake ?? null);
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  useQuakeRealtime(() => {
    void load();
  });

  if (!quake) {
    return (
      <div className="px-4 pt-5">
        <Link href="/quake" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground">
          <ArrowLeft className="size-4" />
          Seismic map
        </Link>
        <p className="mt-8 text-sm text-muted-foreground">Loading earthquake…</p>
      </div>
    );
  }

  return (
    <div className="px-4 pt-5 pb-8">
      <Link href="/quake" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground">
        <ArrowLeft className="size-4" />
        Seismic map
      </Link>
      <p className="mt-4 text-kicker">Official earthquake</p>
      <h1 className="mt-1 text-[32px] font-bold tracking-tight">M{quake.magnitude.toFixed(1)}</h1>
      <div className="mt-3 flex flex-wrap gap-2">
        <Badge
          className="border-transparent text-white"
          style={{ backgroundColor: ALERT_META[quake.alert_level].color }}
        >
          {ALERT_META[quake.alert_level].label}
        </Badge>
        <Badge variant="outline">{quake.source.toUpperCase()}</Badge>
        <Badge variant="secondary">
          {quake.depth_km != null ? `${Math.round(quake.depth_km)} km` : "Depth n/a"}
        </Badge>
      </div>
      <p className="mt-3 flex items-start gap-1.5 text-sm text-muted-foreground">
        <MapPin className="mt-0.5 size-3.5 shrink-0" />
        {quake.location_label}
      </p>
      <p className="mt-2 text-[12px] text-muted-foreground">
        {formatRelativeTime(quake.occurred_at)} · {quake.felt_count} felt · {quake.damage_count} damage
      </p>
      {quake.bulletin_url ? (
        <a
          href={quake.bulletin_url}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex h-11 items-center gap-2 rounded-2xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          <ExternalLink className="size-4" />
          Open bulletin
        </a>
      ) : null}

      <section className="mt-6">
        <h2 className="text-sm font-semibold">Citizen intensity</h2>
        <div className="mt-3 space-y-2">
          {quake.reports.length === 0 ? (
            <p className="text-sm text-muted-foreground">No felt reports linked yet.</p>
          ) : (
            quake.reports.map((report) => (
              <article key={report.id} className="rounded-[20px] border border-border bg-card p-4">
                <p className="text-sm font-bold">{FELT_INTENSITY_META[report.intensity].label}</p>
                <p className="mt-1 text-sm text-muted-foreground">{report.description}</p>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="text-sm font-semibold">Damage reports</h2>
        <div className="mt-3 space-y-2">
          {quake.damage_reports.length === 0 ? (
            <p className="text-sm text-muted-foreground">No damage reports linked yet.</p>
          ) : (
            quake.damage_reports.map((row) => (
              <article key={row.id} className="rounded-[20px] border border-border bg-card p-4">
                <p className="text-sm font-bold">{DAMAGE_META[row.damage].label}</p>
                <p className="mt-1 text-sm text-muted-foreground">{row.description}</p>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
