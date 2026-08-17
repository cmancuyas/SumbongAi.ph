"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { adminRequest, useAdminFetch } from "@/hooks/use-admin-api";
import type { AdminReport, AdminReportStatus } from "@/lib/admin/types";
import { formatRelativeTime } from "@/lib/data";
import { SOS_TYPE_META } from "@/lib/sos/constants";

const variant = {
  pending: "warning",
  verified: "success",
  dispatched: "danger",
  rejected: "outline",
} as const;

export function ReportsPanel() {
  const { data, error, setData } = useAdminFetch<{ reports: AdminReport[] }>(
    "/api/admin/reports",
  );

  async function setStatus(id: string, status: AdminReportStatus) {
    const payload = await adminRequest<{ report: AdminReport }>(
      `/api/admin/reports/${id}`,
      { method: "PATCH", body: JSON.stringify({ status }) },
    );
    setData((current) =>
      current
        ? {
            reports: current.reports.map((row) =>
              row.id === id ? payload.report : row,
            ),
          }
        : current,
    );
  }

  return (
    <div>
      <p className="text-kicker">Moderation queue</p>
      <h2 className="mt-1 text-[28px] font-bold tracking-tight">Reports</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Verify citizen filings, dispatch units, or reject false alarms.
      </p>

      {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}

      <div className="mt-5 space-y-3">
        {(data?.reports ?? []).map((report) => (
          <article
            key={report.id}
            className="rounded-[20px] border border-white/6 bg-card p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-[10px] font-bold tracking-[0.14em] text-primary uppercase">
                {SOS_TYPE_META[report.type].label}
              </p>
              <Badge variant={variant[report.status]}>{report.status}</Badge>
            </div>
            <h3 className="mt-2 text-[17px] font-bold">{report.title}</h3>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
              {report.summary}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {report.address} · {report.reporter_name} ·{" "}
              {formatRelativeTime(report.created_at)}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="success"
                disabled={report.status === "verified"}
                onClick={() => void setStatus(report.id, "verified")}
              >
                Verify
              </Button>
              <Button
                size="sm"
                variant="danger"
                disabled={report.status === "dispatched"}
                onClick={() => void setStatus(report.id, "dispatched")}
              >
                Dispatch
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={report.status === "rejected"}
                onClick={() => void setStatus(report.id, "rejected")}
              >
                Reject
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
