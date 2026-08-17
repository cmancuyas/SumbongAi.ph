"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Camera, MapPin, ShieldCheck } from "lucide-react";

import { DarkMap } from "@/components/dark-map";
import { SeverityBadge } from "@/components/severity-badge";
import { TypeBadge } from "@/components/type-badge";
import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/data";
import type { Incident } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusCopy = {
  reported: "Reported",
  "ai-verified": "Verified by AI",
  "community-confirmed": "Community confirmed",
  dispatched: "Responders dispatched",
  "on-scene": "On scene",
};

export function IncidentDetails({ incident }: { incident: Incident }) {
  const [vote, setVote] = useState<"yes" | "no" | null>(null);
  const yes = incident.confirmations.yes + (vote === "yes" ? 1 : 0);
  const no = incident.confirmations.no + (vote === "no" ? 1 : 0);

  return (
    <div>
      <div className="relative h-56">
        <DarkMap
          incidents={[incident]}
          selectedId={incident.id}
          showUser={false}
          className="absolute inset-0"
        />
        <Link
          href="/"
          className="absolute top-4 left-4 z-10 flex size-10 items-center justify-center rounded-full border border-border bg-surface/80 text-foreground backdrop-blur"
          aria-label="Back to feed"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <div className="absolute right-4 bottom-4 z-10 rounded-full border border-border bg-surface/80 px-3 py-1 text-[11px] text-foreground backdrop-blur">
          {incident.coordinates.lat.toFixed(4)}° N ·{" "}
          {incident.coordinates.lng.toFixed(4)}° E
        </div>
      </div>

      <div className="px-4 pt-5">
        <div className="flex items-center justify-between gap-3">
          <TypeBadge type={incident.type} />
          <SeverityBadge severity={incident.severity} />
        </div>
        <h1 className="mt-3 text-[26px] leading-tight font-bold text-white">
          {incident.title}
        </h1>
        <p className="mt-2 flex items-start gap-1.5 text-sm text-muted-foreground">
          <MapPin className="mt-0.5 size-4 shrink-0" />
          {incident.address}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          {incident.distanceKm.toFixed(1)} km · {formatRelativeTime(incident.reportedAt)} ·{" "}
          {statusCopy[incident.status]}
        </p>

        <p className="mt-4 text-sm leading-6 text-white/80">
          {incident.description}
        </p>

        <section className="mt-6">
          <div className="mb-3 flex items-center gap-2">
            <Camera className="size-4 text-primary" />
            <h2 className="text-sm font-semibold text-white">Scene photos</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {incident.photos.map((photo, index) => (
              <div
                key={photo}
                className="relative h-28 overflow-hidden rounded-[18px] border border-white/6 bg-[#14181d]"
              >
                <div
                  className="absolute inset-0 opacity-80"
                  style={{
                    background:
                      index === 0
                        ? "radial-gradient(circle at 30% 20%, #ef444444, transparent 45%), linear-gradient(160deg, #2a1616, #0d1116)"
                        : "radial-gradient(circle at 70% 40%, #2563eb33, transparent 40%), linear-gradient(160deg, #10202b, #0d1116)",
                  }}
                />
                <span className="absolute right-2 bottom-2 text-[10px] font-semibold tracking-wide text-white/70 uppercase">
                  Live still {index + 1}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 rounded-[20px] border border-white/6 bg-card p-4">
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck className="size-4 text-flood" />
            <h2 className="text-sm font-semibold text-white">
              Verification status
            </h2>
          </div>
          <ol className="relative space-y-4 pl-1">
            {incident.timeline.map((step, index) => (
              <li key={step.id} className="relative flex gap-3">
                {index < incident.timeline.length - 1 ? (
                  <span
                    className={cn(
                      "absolute top-5 left-[7px] h-[calc(100%+4px)] w-px",
                      step.done ? "bg-primary/70" : "bg-border",
                    )}
                  />
                ) : null}
                <span
                  className={cn(
                    "mt-1 size-4 shrink-0 rounded-full border-2",
                    step.done
                      ? "border-primary bg-primary shadow-[0_0_10px_rgb(37_99_235_/_55%)]"
                      : "border-border bg-muted",
                  )}
                />
                <div className="min-w-0 flex-1 pb-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-white">
                      {step.label}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {step.time}
                    </p>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-4 mb-2 rounded-[20px] border border-white/6 bg-card p-4">
          <h2 className="text-sm font-semibold text-white">
            Community confirmation
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Are you nearby and can you confirm this incident?
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              className={cn(
                "h-12 rounded-2xl border-border bg-muted text-sm font-semibold",
                vote === "yes" && "border-success/60 bg-success/15 text-foreground",
              )}
              onClick={() => setVote("yes")}
            >
              Yes · {yes}
            </Button>
            <Button
              variant="outline"
              className={cn(
                "h-12 rounded-2xl border-border bg-muted text-sm font-semibold",
                vote === "no" && "border-white/20 bg-white/5",
              )}
              onClick={() => setVote("no")}
            >
              No · {no}
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
