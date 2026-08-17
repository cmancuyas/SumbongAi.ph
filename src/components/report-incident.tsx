"use client";

import { useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Flame,
  Droplets,
  ImagePlus,
  MapPin,
  ShieldAlert,
  TriangleAlert,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CITY, TYPE_META } from "@/lib/data";
import type { IncidentType } from "@/lib/types";
import { cn } from "@/lib/utils";

const types: {
  key: IncidentType;
  icon: typeof Flame;
}[] = [
  { key: "fire", icon: Flame },
  { key: "flood", icon: Droplets },
  { key: "accident", icon: TriangleAlert },
  { key: "crime", icon: ShieldAlert },
];

export function ReportIncident() {
  const [type, setType] = useState<IncidentType>("fire");
  const [location, setLocation] = useState(
    `Rizal Ave, ${CITY.name} · GPS locked`,
  );
  const [description, setDescription] = useState("");
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (submitted) {
    return (
      <div className="flex min-h-[70dvh] flex-col items-center justify-center px-6 text-center">
        <div className="flex size-20 items-center justify-center rounded-full bg-success/15 text-success glow-success">
          <CheckCircle2 className="size-10" />
        </div>
        <h1 className="mt-6 text-2xl font-bold text-white">Report sent</h1>
        <p className="mt-2 max-w-[280px] text-sm leading-6 text-muted-foreground">
          Command dispatch has your {TYPE_META[type].label.toLowerCase()} report
          from {CITY.name}. Nearby responders are being notified.
        </p>
        <Button
          className="mt-8 h-12 w-full max-w-xs rounded-2xl bg-primary text-base font-semibold"
          onClick={() => {
            setSubmitted(false);
            setDescription("");
            setPhotoName(null);
          }}
        >
          File another report
        </Button>
      </div>
    );
  }

  return (
    <div className="px-4 pt-6">
      <p className="text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
        Emergency intake
      </p>
      <h1 className="mt-1 text-[28px] font-bold tracking-tight text-white">
        Report Incident
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Choose a type, lock your location, then send live intel to command.
      </p>

      <section className="mt-6">
        <Label className="mb-3 text-[13px] text-muted-foreground">
          What are you reporting?
        </Label>
        <div className="grid grid-cols-2 gap-3">
          {types.map((item) => {
            const Icon = item.icon;
            const active = type === item.key;
            const color = TYPE_META[item.key].color;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setType(item.key)}
                className={cn(
                  "flex min-h-[108px] flex-col items-start justify-between rounded-[20px] border bg-card p-4 text-left",
                  active ? "border-transparent" : "border-white/6",
                )}
                style={
                  active
                    ? {
                        backgroundColor: `${color}18`,
                        boxShadow: `inset 0 0 0 1.5px ${color}`,
                      }
                    : undefined
                }
              >
                <span
                  className="flex size-10 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: `${color}22`, color }}
                >
                  <Icon className="size-5" />
                </span>
                <span className="text-base font-bold text-white">
                  {TYPE_META[item.key].label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-6 rounded-[20px] border border-white/6 bg-card p-4">
        <Label htmlFor="location" className="text-[13px] text-muted-foreground">
          Location
        </Label>
        <div className="mt-3 flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <MapPin className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white">{location}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {CITY.coordinates}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          className="mt-4 h-10 w-full rounded-xl border-border bg-muted text-sm"
          onClick={() =>
            setLocation(`Current GPS · ${CITY.name}, ${CITY.region}`)
          }
        >
          Use current GPS
        </Button>
      </section>

      <section className="mt-4">
        <Label className="mb-3 text-[13px] text-muted-foreground">
          Photo upload
        </Label>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex min-h-[132px] w-full flex-col items-center justify-center rounded-[20px] border border-dashed border-white/15 bg-card px-4 text-center"
        >
          {photoName ? (
            <div className="flex items-center gap-3 text-left">
              <Camera className="size-6 text-primary" />
              <div>
                <p className="text-sm font-semibold text-white">{photoName}</p>
                <p className="text-xs text-muted-foreground">
                  Ready to attach to this report
                </p>
              </div>
              <X
                className="size-4 text-muted-foreground"
                onClick={(event) => {
                  event.stopPropagation();
                  setPhotoName(null);
                }}
              />
            </div>
          ) : (
            <>
              <ImagePlus className="size-7 text-primary" />
              <p className="mt-3 text-sm font-semibold text-white">
                Add scene photo
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Camera or gallery · helps AI verification
              </p>
            </>
          )}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            setPhotoName(file?.name ?? null);
          }}
        />
      </section>

      <section className="mt-4">
        <Label htmlFor="description" className="text-[13px] text-muted-foreground">
          Description
        </Label>
        <Textarea
          id="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What is happening, who is at risk, and what you can see right now."
          className="mt-3 min-h-28 rounded-2xl border-white/8 bg-card px-4 py-3 text-sm dark:bg-card"
        />
      </section>

      <Button
        className="mt-6 h-14 w-full rounded-2xl bg-danger text-base font-bold tracking-wide glow-danger"
        onClick={() => setSubmitted(true)}
      >
        Submit report
      </Button>
    </div>
  );
}
