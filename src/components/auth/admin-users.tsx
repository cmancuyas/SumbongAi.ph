"use client";

import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { NativeSelect } from "@/components/ui/form-field";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { RESPONDER_KIND_META } from "@/lib/respond/constants";
import { RESPONDER_KINDS, isResponderKind, type ResponderKind } from "@/lib/respond/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Profile, UserRole } from "@/lib/supabase/types";

export function AdminUsers() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const supabase = createSupabaseBrowserClient();
    const { data, error: loadError } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (loadError) {
      setError(loadError.message);
      return;
    }

    setProfiles(data ?? []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function onRoleChange(id: string, role: UserRole) {
    const responder_kind: ResponderKind | null =
      role === "responder" ? "firefighter" : null;
    const supabase = createSupabaseBrowserClient();
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ role, responder_kind })
      .eq("id", id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setProfiles((current) =>
      current.map((profile) =>
        profile.id === id ? { ...profile, role, responder_kind } : profile,
      ),
    );
  }

  async function onUnitChange(id: string, responder_kind: ResponderKind) {
    const supabase = createSupabaseBrowserClient();
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ responder_kind })
      .eq("id", id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setProfiles((current) =>
      current.map((profile) =>
        profile.id === id ? { ...profile, responder_kind } : profile,
      ),
    );
  }

  return (
    <div className="mt-5 space-y-3">
      {error ? (
        <p className="text-sm text-danger">{error}</p>
      ) : null}
      {profiles.map((profile) => (
        <article
          key={profile.id}
          className="rounded-2xl border border-border bg-card p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold">{profile.full_name || "Unnamed user"}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {profile.mobile_number || "No mobile"} · {profile.location}
              </p>
            </div>
            <Badge
              variant={
                profile.role === "admin"
                  ? "danger"
                  : profile.role === "responder"
                    ? "success"
                    : "info"
              }
            >
              {ROLE_LABELS[profile.role]}
            </Badge>
          </div>
          <NativeSelect
            className="mt-3"
            value={profile.role}
            onChange={(event) =>
              void onRoleChange(profile.id, event.target.value as UserRole)
            }
          >
            <option value="citizen">Citizen</option>
            <option value="responder">Responder</option>
            <option value="admin">Admin</option>
          </NativeSelect>
          {profile.role === "responder" ? (
            <NativeSelect
              className="mt-2"
              value={profile.responder_kind ?? "firefighter"}
              onChange={(event) => {
                const value = event.target.value;
                if (isResponderKind(value)) void onUnitChange(profile.id, value);
              }}
            >
              {RESPONDER_KINDS.map((kind) => (
                <option key={kind} value={kind}>
                  {RESPONDER_KIND_META[kind].label}
                </option>
              ))}
            </NativeSelect>
          ) : null}
        </article>
      ))}
    </div>
  );
}
