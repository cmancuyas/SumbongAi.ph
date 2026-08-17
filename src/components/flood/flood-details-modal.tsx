"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, LoaderCircle, MapPin, Users, X } from "lucide-react";

import { FloodPhotoGallery } from "@/components/flood/flood-photo-gallery";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusAlert } from "@/components/ui/alert";
import { useFloodRealtime } from "@/hooks/use-flood-realtime";
import { useRole } from "@/hooks/use-role";
import { FLOOD_LEVEL_META, FLOOD_STATUS_META, FLOOD_STATUSES } from "@/lib/flood/constants";
import { formatRelativeTime } from "@/lib/data";
import type { FloodReportDetail, FloodReportStatus } from "@/lib/flood/types";

export function FloodDetailsModal({
  reportId,
  onClose,
}: {
  reportId: string;
  onClose: () => void;
}) {
  const { isStaff } = useRole();
  const [report, setReport] = useState<FloodReportDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [updating, setUpdating] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/flood/${reportId}`, { cache: "no-store" });
      const payload = (await response.json().catch(() => null)) as
        | { report?: FloodReportDetail; error?: string }
        | null;
      if (!response.ok || !payload?.report) {
        throw new Error(payload?.error ?? "Could not load flood report");
      }
      setReport(payload.report);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load flood report");
    }
  }, [reportId]);

  useEffect(() => {
    void load();
  }, [load]);

  useFloodRealtime(reportId, (event) => {
    setReport((current) => {
      if (!current) return current;
      if (event.report.lat === 0 && event.report.lng === 0) {
        void load();
        return current;
      }
      return {
        ...current,
        ...event.report,
        confirmation_count:
          event.type === "flood:confirmed"
            ? event.confirmationCount || event.report.confirmation_count || current.confirmation_count
            : event.report.confirmation_count || current.confirmation_count,
        status: event.report.status || current.status,
      };
    });
    void load();
  });

  async function confirm() {
    if (!report || report.confirmed_by_me || report.is_own_report) return;
    setConfirming(true);
    setError(null);
    try {
      const response = await fetch(`/api/flood/${report.id}/confirm`, { method: "POST" });
      const payload = (await response.json().catch(() => null)) as
        | { report?: FloodReportDetail; error?: string }
        | null;
      if (!response.ok || !payload?.report) {
        throw new Error(payload?.error ?? "Could not confirm this flood");
      }
      setReport(payload.report);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not confirm this flood");
    } finally {
      setConfirming(false);
    }
  }

  async function setStatus(status: FloodReportStatus) {
    if (!report) return;
    setUpdating(true);
    setError(null);
    try {
      const response = await fetch(`/api/flood/${report.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { report?: FloodReportDetail; error?: string }
        | null;
      if (!response.ok || !payload?.report) {
        throw new Error(payload?.error ?? "Could not update status");
      }
      setReport(payload.report);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update status");
    } finally {
      setUpdating(false);
    }
  }

  const level = report ? FLOOD_LEVEL_META[report.level] : null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 md:items-center">
      <button
        type="button"
        className="absolute inset-0"
        aria-label="Close flood details"
        onClick={onClose}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="flood-details-title"
        className="relative z-10 max-h-[88dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[28px] border border-border bg-background p-4 pb-6 shadow-2xl md:rounded-[28px]"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-kicker">Flood report</p>
            <h2 id="flood-details-title" className="mt-1 text-lg font-bold">
              {level?.label ?? "Loading…"}
            </h2>
          </div>
          <Button size="icon" variant="ghost" onClick={onClose} aria-label="Close">
            <X className="size-5" />
          </Button>
        </div>

        {!report ? (
          <div className="flex h-40 items-center justify-center text-muted-foreground">
            <LoaderCircle className="size-5 animate-spin" />
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Badge style={{ backgroundColor: level?.color }} className="border-transparent text-white">
                {level?.label}
              </Badge>
              <Badge variant={report.status === "resolved" ? "success" : "info"}>
                {FLOOD_STATUS_META[report.status].label}
              </Badge>
              <span className="text-[11px] text-muted-foreground">
                {formatRelativeTime(report.created_at)}
              </span>
            </div>

            <p className="mt-3 text-sm leading-6 text-foreground">{report.description}</p>
            <p className="mt-2 flex items-start gap-1.5 text-[13px] text-muted-foreground">
              <MapPin className="mt-0.5 size-3.5 shrink-0" />
              {report.location_label}
            </p>

            <div className="mt-4">
              <FloodPhotoGallery photos={report.photos} />
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-[20px] border border-border bg-card px-4 py-3">
              <Users className="size-4 text-primary" />
              <p className="text-sm font-semibold">
                {report.confirmation_count} community confirmation
                {report.confirmation_count === 1 ? "" : "s"}
              </p>
            </div>

            {error ? (
              <StatusAlert className="mt-3" variant="danger" title="Could not update">
                {error}
              </StatusAlert>
            ) : null}

            <Button
              className="mt-4"
              size="xl"
              variant={report.confirmed_by_me ? "secondary" : "default"}
              disabled={confirming || report.confirmed_by_me || report.is_own_report}
              onClick={() => void confirm()}
            >
              {confirming ? <LoaderCircle className="size-4 animate-spin" /> : <Check className="size-4" />}
              {report.is_own_report
                ? "This is your report"
                : report.confirmed_by_me
                  ? "You confirmed this flood"
                  : "I see this flood"}
            </Button>

            {isStaff ? (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {FLOOD_STATUSES.map((status) => (
                  <Button
                    key={status}
                    size="sm"
                    variant={report.status === status ? "default" : "outline"}
                    disabled={updating}
                    onClick={() => void setStatus(status)}
                  >
                    {FLOOD_STATUS_META[status].label}
                  </Button>
                ))}
              </div>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}
