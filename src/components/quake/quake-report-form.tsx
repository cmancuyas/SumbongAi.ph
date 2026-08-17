"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle, MapPin, Activity } from "lucide-react";
import Link from "next/link";

import { StatusAlert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useGeolocation } from "@/hooks/use-geolocation";
import {
  DAMAGE_LEVELS,
  DAMAGE_META,
  FELT_INTENSITIES,
  FELT_INTENSITY_META,
} from "@/lib/quake/constants";
import type { DamageLevel, Earthquake, FeltIntensity } from "@/lib/quake/types";
import { cn } from "@/lib/utils";

export function QuakeReportForm() {
  const router = useRouter();
  const { locate, useCityCenter, status: geoStatus, fix, error: geoError } = useGeolocation();
  const [intensity, setIntensity] = useState<FeltIntensity | null>(null);
  const [damage, setDamage] = useState<DamageLevel>("no_damage");
  const [description, setDescription] = useState("");
  const [earthquakeId, setEarthquakeId] = useState<string>("");
  const [earthquakes, setEarthquakes] = useState<Earthquake[]>([]);
  const [phase, setPhase] = useState<"intake" | "confirm" | "sending">("intake");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    locate();
  }, [locate]);

  useEffect(() => {
    void fetch("/api/earthquakes", { cache: "no-store" })
      .then((response) => response.json())
      .then((payload: { earthquakes?: Earthquake[] }) => {
        setEarthquakes((payload.earthquakes ?? []).slice(0, 8));
      })
      .catch(() => null);
  }, []);

  async function submit() {
    if (!intensity || !fix) return;
    setPhase("sending");
    setError(null);
    try {
      const response = await fetch("/api/earthquakes/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intensity,
          damage,
          description,
          lat: fix.lat,
          lng: fix.lng,
          accuracy_m: fix.accuracy_m,
          location_label: fix.label,
          earthquake_id: earthquakeId || null,
        }),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        throw new Error(payload?.error ?? "Could not file earthquake report");
      }
      router.replace("/quake");
    } catch (cause) {
      setPhase("confirm");
      setError(cause instanceof Error ? cause.message : "Could not file earthquake report");
    }
  }

  const canConfirm = Boolean(intensity && fix && description.trim().length >= 4) && phase !== "sending";

  return (
    <div className="px-4 pt-5 pb-8">
      <Link
        href="/quake"
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to seismic map
      </Link>

      <header className="mt-4">
        <p className="text-kicker">Did you feel it?</p>
        <h1 className="mt-1 text-[28px] leading-none font-bold tracking-tight">
          {phase === "confirm" ? "Confirm felt report" : "Report shaking"}
        </h1>
        <p className="mt-2 text-[13px] text-muted-foreground">
          Intensity and damage from the street help Calamba map what official bulletins cannot see.
        </p>
      </header>

      {error ? (
        <StatusAlert className="mt-4" variant="danger" title="Could not send report">
          {error}
        </StatusAlert>
      ) : null}

      {phase !== "intake" && intensity && fix ? (
        <section className="mt-6 space-y-3 rounded-[20px] border border-border bg-card p-4">
          <span
            className="inline-flex h-6 items-center rounded-lg px-2 text-[11px] font-semibold tracking-wide text-white uppercase"
            style={{ backgroundColor: FELT_INTENSITY_META[intensity].color }}
          >
            {FELT_INTENSITY_META[intensity].label}
          </span>
          <p className="text-sm">{DAMAGE_META[damage].label}</p>
          <p className="text-sm leading-6">{description.trim()}</p>
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <MapPin className="mt-0.5 size-3.5 shrink-0" />
            {fix.label}
          </p>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <Button variant="outline" onClick={() => setPhase("intake")}>
              Edit
            </Button>
            <Button onClick={() => void submit()} disabled={phase === "sending"}>
              {phase === "sending" ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Activity className="size-4" />
              )}
              Send report
            </Button>
          </div>
        </section>
      ) : (
        <>
          <section className="mt-6">
            <p className="mb-2 text-[12px] font-semibold tracking-wide text-muted-foreground uppercase">
              Intensity
            </p>
            <div className="grid grid-cols-1 gap-2">
              {FELT_INTENSITIES.map((level) => {
                const meta = FELT_INTENSITY_META[level];
                const selected = intensity === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setIntensity(level)}
                    className={cn(
                      "rounded-[20px] border px-4 py-3 text-left",
                      selected ? "text-white" : "border-border bg-card",
                    )}
                    style={selected ? { backgroundColor: meta.color, borderColor: "transparent" } : undefined}
                  >
                    <p className="text-sm font-bold">{meta.label}</p>
                    <p className={cn("mt-1 text-[12px]", selected ? "text-white/85" : "text-muted-foreground")}>
                      {meta.detail}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="mt-5">
            <p className="mb-2 text-[12px] font-semibold tracking-wide text-muted-foreground uppercase">
              Damage
            </p>
            <div className="grid grid-cols-1 gap-2">
              {DAMAGE_LEVELS.map((level) => {
                const meta = DAMAGE_META[level];
                const selected = damage === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDamage(level)}
                    className={cn(
                      "rounded-[20px] border px-4 py-3 text-left",
                      selected ? "border-primary bg-primary/10" : "border-border bg-card",
                    )}
                  >
                    <p className="text-sm font-bold">{meta.label}</p>
                    <p className="mt-1 text-[12px] text-muted-foreground">{meta.detail}</p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="mt-4 rounded-[20px] border border-border bg-card p-4">
            <div className="flex items-start gap-3">
              <div className="flex size-10 items-center justify-center rounded-2xl bg-warning/15 text-warning">
                {geoStatus === "locating" ? (
                  <LoaderCircle className="size-5 animate-spin" />
                ) : (
                  <MapPin className="size-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">
                  {geoStatus === "locating" ? "Acquiring GPS…" : "GPS coordinates"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {fix
                    ? `${fix.lat.toFixed(5)}, ${fix.lng.toFixed(5)}`
                    : "Waiting for device location"}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={locate}>
                Retry
              </Button>
            </div>
            {geoError ? (
              <div className="mt-3 space-y-2">
                <p className="text-xs text-warning">{geoError}</p>
                <Button variant="secondary" size="sm" onClick={useCityCenter}>
                  Use Calamba City center
                </Button>
              </div>
            ) : null}
          </section>

          {earthquakes.length ? (
            <label className="mt-4 block text-sm">
              <span className="mb-2 block text-[12px] font-semibold tracking-wide text-muted-foreground uppercase">
                Link official event (optional)
              </span>
              <select
                className="h-12 w-full rounded-2xl border border-input bg-surface px-4 text-sm"
                value={earthquakeId}
                onChange={(event) => setEarthquakeId(event.target.value)}
              >
                <option value="">Auto-match nearest quake</option>
                {earthquakes.map((quake) => (
                  <option key={quake.id} value={quake.id}>
                    M{quake.magnitude.toFixed(1)} · {quake.location_label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <Textarea
            className="mt-4"
            value={description}
            maxLength={800}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What did you feel? Did anything fall or crack?"
          />

          <Button
            size="xl"
            className="mt-6"
            disabled={!canConfirm}
            onClick={() => setPhase("confirm")}
          >
            <Activity className="size-4" />
            {intensity ? `Review ${FELT_INTENSITY_META[intensity].label} report` : "Select intensity"}
          </Button>
        </>
      )}
    </div>
  );
}
