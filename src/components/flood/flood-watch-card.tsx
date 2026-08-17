"use client";

import Link from "next/link";
import { MapPin, Waves } from "lucide-react";

import { useFloodReports } from "@/hooks/use-flood-reports";
import { FLOOD_LEVEL_META } from "@/lib/flood/constants";

export function FloodWatchCard() {
  const { reports } = useFloodReports();
  const active = reports.filter((report) => report.status !== "resolved");
  const hottest = active[0];

  return (
    <Link
      href="/flood"
      className="mb-5 flex min-h-14 items-center gap-3 rounded-[20px] border border-sky-400/25 bg-sky-400/10 px-4 py-3"
    >
      <div className="flex size-10 items-center justify-center rounded-2xl bg-sky-400/20 text-sky-300">
        <Waves className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white">Flood watch</p>
        <p className="text-xs text-muted-foreground">
          {active.length
            ? `${active.length} live pin${active.length === 1 ? "" : "s"}${
                hottest
                  ? ` · ${FLOOD_LEVEL_META[hottest.level].label}`
                  : ""
              }`
            : "Report water on your street"}
        </p>
      </div>
      <MapPin className="size-4 text-sky-300" />
    </Link>
  );
}
