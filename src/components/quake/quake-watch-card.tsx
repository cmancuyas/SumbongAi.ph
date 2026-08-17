"use client";

import Link from "next/link";
import { Activity } from "lucide-react";

import { useQuakeAnalytics } from "@/hooks/use-quake-analytics";
import { ALERT_META } from "@/lib/quake/constants";

export function QuakeWatchCard() {
  const { analytics } = useQuakeAnalytics();
  const latest = analytics?.latest;

  return (
    <Link
      href="/quake"
      className="mb-5 flex min-h-14 items-center gap-3 rounded-[20px] border border-warning/25 bg-warning/10 px-4 py-3"
    >
      <div className="flex size-10 items-center justify-center rounded-2xl bg-warning/20 text-warning">
        <Activity className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white">Earthquake intel</p>
        <p className="text-xs text-muted-foreground">
          {latest
            ? `M${latest.magnitude.toFixed(1)} · ${ALERT_META[latest.alert_level].label} · ${analytics?.felt24h ?? 0} felt today`
            : "Official epicenters and felt reports"}
        </p>
      </div>
    </Link>
  );
}
