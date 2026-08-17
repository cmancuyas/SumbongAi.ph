"use client";

import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { NativeSelect } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { adminRequest, useAdminFetch } from "@/hooks/use-admin-api";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { RESPONDER_KIND_META } from "@/lib/respond/constants";
import { RESPONDER_KINDS, isResponderKind } from "@/lib/respond/types";
import type { AccountStatus, AdminCitizen } from "@/lib/admin/types";
import type { UserRole } from "@/lib/supabase/types";

export function CitizensPanel() {
  const { data, loading, error, setData } = useAdminFetch<{ citizens: AdminCitizen[] }>(
    "/api/admin/citizens",
  );
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<"all" | UserRole>("all");

  const rows = useMemo(() => {
    const list = data?.citizens ?? [];
    return list.filter((row) => {
      const matchesRole = role === "all" || row.role === role;
      const haystack = `${row.full_name} ${row.mobile_number ?? ""} ${row.location}`.toLowerCase();
      return matchesRole && haystack.includes(query.trim().toLowerCase());
    });
  }, [data, query, role]);

  async function patch(id: string, body: Record<string, unknown>) {
    const payload = await adminRequest<{ citizen: AdminCitizen }>(`/api/admin/citizens/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
    setData((current) =>
      current
        ? {
            citizens: current.citizens.map((row) =>
              row.id === id ? payload.citizen : row,
            ),
          }
        : current,
    );
  }

  return (
    <div>
      <p className="text-kicker">Resident registry</p>
      <h2 className="mt-1 text-[28px] font-bold tracking-tight">Citizen management</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Search residents, assign responder units, and suspend accounts.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_160px]">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search name, mobile, barangay"
        />
        <NativeSelect
          value={role}
          onChange={(event) => setRole(event.target.value as "all" | UserRole)}
        >
          <option value="all">All roles</option>
          <option value="citizen">Citizens</option>
          <option value="responder">Responders</option>
          <option value="admin">Admins</option>
        </NativeSelect>
      </div>

      {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
      {loading && !data ? (
        <div className="mt-4 space-y-3">
          <Skeleton className="h-24 rounded-[20px]" />
          <Skeleton className="h-24 rounded-[20px]" />
        </div>
      ) : null}

      <div className="mt-4 space-y-3">
        {rows.map((citizen) => (
          <article
            key={citizen.id}
            className="rounded-[20px] border border-white/6 bg-card p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-white">{citizen.full_name}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {citizen.mobile_number || "No mobile"} · {citizen.location}
                </p>
              </div>
              <Badge
                variant={
                  citizen.account_status === "suspended"
                    ? "danger"
                    : citizen.role === "admin"
                      ? "warning"
                      : citizen.role === "responder"
                        ? "success"
                        : "info"
                }
              >
                {citizen.account_status === "suspended"
                  ? "Suspended"
                  : ROLE_LABELS[citizen.role]}
              </Badge>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <NativeSelect
                value={citizen.role}
                onChange={(event) =>
                  void patch(citizen.id, { role: event.target.value })
                }
              >
                <option value="citizen">Citizen</option>
                <option value="responder">Responder</option>
                <option value="admin">Admin</option>
              </NativeSelect>
              {citizen.role === "responder" ? (
                <NativeSelect
                  value={citizen.responder_kind ?? "firefighter"}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (isResponderKind(value)) {
                      void patch(citizen.id, { responder_kind: value });
                    }
                  }}
                >
                  {RESPONDER_KINDS.map((kind) => (
                    <option key={kind} value={kind}>
                      {RESPONDER_KIND_META[kind].label}
                    </option>
                  ))}
                </NativeSelect>
              ) : (
                <Input
                  defaultValue={citizen.location}
                  onBlur={(event) => {
                    const location = event.target.value.trim();
                    if (location && location !== citizen.location) {
                      void patch(citizen.id, { location });
                    }
                  }}
                />
              )}
              <NativeSelect
                value={citizen.account_status}
                onChange={(event) =>
                  void patch(citizen.id, {
                    account_status: event.target.value as AccountStatus,
                  })
                }
              >
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </NativeSelect>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
