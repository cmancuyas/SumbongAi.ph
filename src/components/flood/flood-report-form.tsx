"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ImagePlus, LoaderCircle, MapPin, Waves, X } from "lucide-react";
import Link from "next/link";

import { FloodLevelPicker } from "@/components/flood/flood-level-picker";
import { StatusAlert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useGeolocation } from "@/hooks/use-geolocation";
import {
  FLOOD_LEVEL_META,
  MAX_FLOOD_DESCRIPTION,
  MAX_FLOOD_PHOTOS,
} from "@/lib/flood/constants";
import { uploadFloodImage } from "@/lib/flood/image";
import type { FloodLevel, FloodReportDetail } from "@/lib/flood/types";
import { cn } from "@/lib/utils";

export function FloodReportForm() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const { locate, useCityCenter, status: geoStatus, fix, error: geoError } = useGeolocation();
  const [level, setLevel] = useState<FloodLevel | null>(null);
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [phase, setPhase] = useState<"intake" | "confirm" | "sending">("intake");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    locate();
  }, [locate]);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, MAX_FLOOD_PHOTOS - photos.length)) {
        uploaded.push(await uploadFloodImage(file));
      }
      setPhotos((current) => [...current, ...uploaded].slice(0, MAX_FLOOD_PHOTOS));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function submit() {
    if (!level || !fix) return;
    setPhase("sending");
    setError(null);
    try {
      const response = await fetch("/api/flood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level,
          description,
          lat: fix.lat,
          lng: fix.lng,
          accuracy_m: fix.accuracy_m,
          location_label: fix.label,
          photo_urls: photos,
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { report?: FloodReportDetail; error?: string }
        | null;
      if (!response.ok || !payload?.report) {
        throw new Error(payload?.error ?? "Could not file flood report");
      }
      router.replace(`/flood/${payload.report.id}`);
    } catch (cause) {
      setPhase("confirm");
      setError(cause instanceof Error ? cause.message : "Could not file flood report");
    }
  }

  const canConfirm =
    Boolean(level && fix && description.trim().length >= 8) && !uploading && phase !== "sending";

  return (
    <div className="px-4 pt-5 pb-8">
      <Link
        href="/flood"
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to flood map
      </Link>

      <header className="mt-4">
        <p className="text-kicker">Community flood watch</p>
        <h1 className="mt-1 text-[28px] leading-none font-bold tracking-tight">
          {phase === "confirm" ? "Confirm flood report" : "Report a flood"}
        </h1>
        <p className="mt-2 text-[13px] text-muted-foreground">
          GPS is captured from this device. Neighbors can confirm the water level on the live map.
        </p>
      </header>

      {error ? (
        <StatusAlert className="mt-4" variant="danger" title="Could not send report">
          {error}
        </StatusAlert>
      ) : null}

      {phase !== "intake" && level && fix ? (
        <section className="mt-6 space-y-3 rounded-[20px] border border-border bg-card p-4">
          <BadgeRow level={level} />
          <p className="text-sm leading-6">{description.trim()}</p>
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <MapPin className="mt-0.5 size-3.5 shrink-0" />
            {fix.label}
            {fix.accuracy_m ? ` · ±${Math.round(fix.accuracy_m)}m` : ""}
          </p>
          {photos.length ? (
            <div className="flex gap-2 overflow-x-auto">
              {photos.map((url) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={url}
                  src={url}
                  alt=""
                  className="size-16 rounded-xl object-cover"
                />
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">No photos attached</p>
          )}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <Button variant="outline" onClick={() => setPhase("intake")}>
              Edit
            </Button>
            <Button onClick={() => void submit()} disabled={phase === "sending"}>
              {phase === "sending" ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Waves className="size-4" />
              )}
              Send report
            </Button>
          </div>
        </section>
      ) : (
        <>
          <section className="mt-6">
            <p className="mb-2 text-[12px] font-semibold tracking-wide text-muted-foreground uppercase">
              Flood level
            </p>
            <FloodLevelPicker value={level} onChange={setLevel} />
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

          <Textarea
            className="mt-4"
            value={description}
            maxLength={MAX_FLOOD_DESCRIPTION}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the water, the street, and whether people can still pass."
          />
          <p className="mt-1 text-right text-[11px] text-muted-foreground">
            {description.trim().length}/{MAX_FLOOD_DESCRIPTION}
          </p>

          <section className="mt-4">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(event) => void onFiles(event.target.files)}
            />
            <div className="flex flex-wrap gap-2">
              {photos.map((url) => (
                <div key={url} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="size-20 rounded-2xl object-cover" />
                  <button
                    type="button"
                    className="absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full bg-background text-foreground shadow"
                    onClick={() => setPhotos((current) => current.filter((item) => item !== url))}
                    aria-label="Remove photo"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ))}
              {photos.length < MAX_FLOOD_PHOTOS ? (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className={cn(
                    "flex size-20 flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-border bg-card text-[11px] text-muted-foreground",
                    uploading && "opacity-60",
                  )}
                >
                  {uploading ? (
                    <LoaderCircle className="size-4 animate-spin" />
                  ) : (
                    <ImagePlus className="size-4" />
                  )}
                  Photo
                </button>
              ) : null}
            </div>
          </section>

          <Button
            size="xl"
            className="mt-6"
            disabled={!canConfirm}
            onClick={() => setPhase("confirm")}
          >
            <Waves className="size-4" />
            {level ? `Review ${FLOOD_LEVEL_META[level].label} report` : "Select a flood level"}
          </Button>
        </>
      )}
    </div>
  );
}

function BadgeRow({ level }: { level: FloodLevel }) {
  const meta = FLOOD_LEVEL_META[level];
  return (
    <span
      className="inline-flex h-6 items-center rounded-lg px-2 text-[11px] font-semibold tracking-wide text-white uppercase"
      style={{ backgroundColor: meta.color }}
    >
      {meta.label}
    </span>
  );
}
