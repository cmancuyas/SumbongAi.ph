"use client";

import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { NativeSelect } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { adminRequest, useAdminFetch } from "@/hooks/use-admin-api";
import { useRealtimeRefresh } from "@/hooks/use-realtime-refresh";
import { INCIDENT_REALTIME_EVENTS } from "@/lib/realtime/events";
import { formatMinutes } from "@/lib/admin/time";
import type { AdminIncident } from "@/lib/admin/types";
import { formatRelativeTime } from "@/lib/data";
import { SOS_STATUS_META, SOS_STATUSES, SOS_TYPE_META, SOS_TYPES } from "@/lib/sos/constants";
import type { SosStatus, SosType } from "@/lib/sos/types";

export function IncidentsPanel() {
  const { data, loading, error, setData, reload } = useAdminFetch<{
    incidents: AdminIncident[];
  }>("/api/admin/incidents");
  useRealtimeRefresh(INCIDENT_REALTIME_EVENTS, reload);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<"all" | SosType>("all");
  const [status, setStatus] = useState<"all" | SosStatus>("all");

  const rows = useMemo(() => {
    return (data?.incidents ?? []).filter((row) => {
      const matchesType = type === "all" || row.type === type;
      const matchesStatus = status === "all" || row.status === status;
      const haystack = `${row.title} ${row.location} ${row.reporter_name}`.toLowerCase();
      return matchesType && matchesStatus && haystack.includes(query.trim().toLowerCase());
    });
  }, [data, query, status, type]);

  async function onStatus(id: string, next: SosStatus) {
    const payload = await adminRequest<{ incident: AdminIncident }>(
      `/api/admin/incidents/${id}`,
      { method: "PATCH", body: JSON.stringify({ status: next }) },
    );
    setData((current) =>
      current
        ? {
            incidents: current.incidents.map((row) =>
              row.id === id ? payload.incident : row,
            ),
          }
        : current,
    );
  }

  return (
    <div>
      <p className="text-kicker">Dispatch desk</p>
      <h2 className="mt-1 text-[28px] font-bold tracking-tight">Incident management</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Filter the live SOS queue, reassign status, and track response time.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search title, place, reporter"
          className="sm:col-span-1"
        />
        <NativeSelect
          value={type}
          onChange={(event) => setType(event.target.value as "all" | SosType)}
        >
          <option value="all">All types</option>
          {SOS_TYPES.map((key) => (
            <option key={key} value={key}>
              {SOS_TYPE_META[key].label}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          value={status}
          onChange={(event) => setStatus(event.target.value as "all" | SosStatus)}
        >
          <option value="all">All statuses</option>
          {SOS_STATUSES.map((key) => (
            <option key={key} value={key}>
              {SOS_STATUS_META[key].label}
            </option>
          ))}
        </NativeSelect>
      </div>

      {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
      {loading && !data ? (
        <Skeleton className="mt-4 h-36 rounded-[20px]" />
      ) : null}

      <div className="mt-4 space-y-3">
        {rows.map((incident) => (
          <article
            key={incident.id}
            className="rounded-[20px] border border-white/6 bg-card p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold tracking-[0.14em] text-primary uppercase">
                  {SOS_TYPE_META[incident.type].label}
                </p>
                <h3 className="mt-1 text-[17px] font-bold text-white">{incident.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {incident.location} · {incident.reporter_name} ·{" "}
                  {formatRelativeTime(incident.created_at)}
                </p>
              </div>
              <Badge variant={incident.status === "resolved" ? "success" : "danger"}>
                {SOS_STATUS_META[incident.status].label}
              </Badge>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Response {formatMinutes(incident.response_minutes)}
              </p>
              <NativeSelect
                className="max-w-[220px]"
                value={incident.status}
                onChange={(event) =>
                  void onStatus(incident.id, event.target.value as SosStatus)
                }
              >
                {SOS_STATUSES.map((key) => (
                  <option key={key} value={key}>
                    {SOS_STATUS_META[key].label}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
