"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle, MapPin, Radio } from "lucide-react";
import Link from "next/link";

import { SosTypeGrid } from "@/components/sos/sos-type-grid";
import { StatusAlert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useGeolocation } from "@/hooks/use-geolocation";
import { useSos } from "@/hooks/use-sos";
import { SOS_TYPE_META } from "@/lib/sos/constants";
import type { SosType } from "@/lib/sos/types";
import { cn } from "@/lib/utils";

const pipeline = [
  "Choose emergency type",
  "Confirm GPS coordinates",
  "Generate incident record",
  "Notify responders",
  "Open live status",
];

export function SosWizard() {
  const router = useRouter();
  const { locate, useCityCenter, status: geoStatus, fix, error: geoError } = useGeolocation();
  const { createIncident, creating, error } = useSos();
  const [type, setType] = useState<SosType | null>(null);
  const [notes, setNotes] = useState("");
  const [phase, setPhase] = useState<"intake" | "confirm" | "sending">("intake");
  const [completedThrough, setCompletedThrough] = useState(0);

  useEffect(() => {
    locate();
  }, [locate]);

  async function submit() {
    if (!type || !fix) return;
    setPhase("sending");
    setCompletedThrough(1);

    const timers = [
      window.setTimeout(() => setCompletedThrough(2), 250),
      window.setTimeout(() => setCompletedThrough(3), 700),
    ];

    try {
      const incident = await createIncident({
        type,
        lat: fix.lat,
        lng: fix.lng,
        accuracy_m: fix.accuracy_m,
        location_label: fix.label,
        notes: notes.trim() || null,
      });
      setCompletedThrough(4);
      window.setTimeout(() => {
        router.replace(`/sos/${incident.id}`);
      }, 350);
    } catch {
      setPhase("confirm");
      setCompletedThrough(0);
    } finally {
      timers.forEach((timer) => window.clearTimeout(timer));
    }
  }

  const canConfirm = Boolean(type && fix && !creating);

  return (
    <div className="px-4 pt-5 pb-8">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground"
      >
        <ArrowLeft className="size-4" />
        Cancel
      </Link>

      <p className="mt-5 text-kicker">SOS emergency</p>
      <h1 className="mt-1 text-[28px] font-bold tracking-tight">
        {phase === "sending"
          ? "Dispatching"
          : phase === "confirm"
            ? "Confirm SOS"
            : "What is happening?"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {phase === "confirm"
          ? "Check the type and pin before responders are notified."
          : "Choose a type, lock GPS, then confirm. Responders are notified only after you send."}
      </p>

      {phase === "sending" ? (
        <ol className="mt-8 space-y-3" aria-live="polite">
          {pipeline.map((label, index) => {
            const done = index <= completedThrough;
            const current = index === completedThrough + 1 || (creating && index === 2);
            return (
              <li
                key={label}
                className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3"
                aria-current={current ? "step" : undefined}
              >
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full text-xs font-bold",
                    done
                      ? "bg-success/15 text-success"
                      : current
                        ? "bg-danger/15 text-danger"
                        : "bg-muted text-muted-foreground",
                  )}
                >
                  {done ? "✓" : index + 1}
                </span>
                <span className="text-sm font-medium">{label}</span>
                {current ? (
                  <LoaderCircle className="ml-auto size-4 animate-spin text-danger" />
                ) : null}
              </li>
            );
          })}
        </ol>
      ) : phase === "confirm" && type && fix ? (
        <section className="mt-6 space-y-4">
          <div className="rounded-[20px] border border-danger/30 bg-danger/10 p-4">
            <p className="text-xs font-semibold tracking-wide text-danger uppercase">
              {SOS_TYPE_META[type].label}
            </p>
            <p className="mt-2 text-base font-semibold">{SOS_TYPE_META[type].detail}</p>
            <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0" />
              {fix.label}
              {fix.fallback ? " · city center fallback" : ""}
            </p>
          </div>
          {error ? (
            <StatusAlert variant="danger" title="SOS failed">
              {error}
            </StatusAlert>
          ) : null}
          <Button
            size="xl"
            variant="danger"
            className="w-full"
            disabled={!canConfirm}
            onClick={() => void submit()}
          >
            <Radio className="size-4" />
            Confirm and send SOS
          </Button>
          <Button
            size="xl"
            variant="secondary"
            className="w-full"
            onClick={() => setPhase("intake")}
          >
            Back
          </Button>
        </section>
      ) : (
        <>
          <section className="mt-6">
            <SosTypeGrid value={type} onChange={setType} />
          </section>

          <section className="mt-4 rounded-[20px] border border-border bg-card p-4">
            <div className="flex items-start gap-3">
              <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/15 text-primary">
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
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {fix
                    ? `${fix.lat.toFixed(5)}, ${fix.lng.toFixed(5)}${
                        fix.accuracy_m ? ` · ±${Math.round(fix.accuracy_m)}m` : ""
                      }`
                    : "Waiting for device location"}
                </p>
                {fix?.fallback ? (
                  <p className="mt-1 text-xs text-warning">Using Calamba City center</p>
                ) : null}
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

          {type === "other" ? (
            <Textarea
              className="mt-4"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Describe the emergency"
            />
          ) : null}

          <Button
            size="xl"
            variant="danger"
            className="mt-6"
            disabled={!canConfirm}
            onClick={() => setPhase("confirm")}
          >
            <Radio className="size-4" />
            {type ? `Review ${SOS_TYPE_META[type].label} SOS` : "Select a type"}
          </Button>
        </>
      )}
    </div>
  );
}
