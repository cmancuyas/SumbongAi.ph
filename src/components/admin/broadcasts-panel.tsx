"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { adminRequest, useAdminFetch } from "@/hooks/use-admin-api";
import type {
  AdminBroadcast,
  BroadcastAudience,
  BroadcastSeverity,
} from "@/lib/admin/types";
import { formatRelativeTime } from "@/lib/data";

const severityVariant = {
  info: "info",
  warning: "warning",
  critical: "danger",
} as const;

export function BroadcastsPanel() {
  const { data, error, setData } = useAdminFetch<{ broadcasts: AdminBroadcast[] }>(
    "/api/admin/broadcasts",
  );
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [severity, setSeverity] = useState<BroadcastSeverity>("warning");
  const [audience, setAudience] = useState<BroadcastAudience>("all");
  const [saving, setSaving] = useState(false);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  async function create(sendNow: boolean) {
    setSaving(true);
    setFormError(null);
    try {
      const created = await adminRequest<{ broadcast: AdminBroadcast }>(
        "/api/admin/broadcasts",
        {
          method: "POST",
          body: JSON.stringify({ title, body, severity, audience }),
        },
      );
      let row = created.broadcast;
      if (sendNow) {
        const sent = await adminRequest<{ broadcast: AdminBroadcast }>(
          `/api/admin/broadcasts/${row.id}`,
          { method: "POST" },
        );
        row = sent.broadcast;
      }
      setData((current) => ({
        broadcasts: [row, ...(current?.broadcasts ?? [])],
      }));
      setTitle("");
      setBody("");
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "Could not send");
    } finally {
      setSaving(false);
    }
  }

  async function send(id: string) {
    setSendingId(id);
    try {
      const payload = await adminRequest<{ broadcast: AdminBroadcast }>(
        `/api/admin/broadcasts/${id}`,
        { method: "POST" },
      );
      setData((current) =>
        current
          ? {
              broadcasts: current.broadcasts.map((row) =>
                row.id === id ? payload.broadcast : row,
              ),
            }
          : current,
      );
    } finally {
      setSendingId(null);
    }
  }

  return (
    <div>
      <p className="text-kicker">Citywide alert</p>
      <h2 className="mt-1 text-[28px] font-bold tracking-tight">Emergency broadcasts</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Push a flash alert to all residents, citizens only, or on-duty responders.
      </p>

      <form
        className="mt-5 space-y-3 rounded-[20px] border border-danger/25 bg-danger/5 p-4"
        onSubmit={(event) => {
          event.preventDefault();
          void create(true);
        }}
      >
        <Input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Alert title"
          required
        />
        <Textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="What should people do right now?"
          required
        />
        <div className="grid gap-2 sm:grid-cols-2">
          <NativeSelect
            value={severity}
            onChange={(event) => setSeverity(event.target.value as BroadcastSeverity)}
          >
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="critical">Critical</option>
          </NativeSelect>
          <NativeSelect
            value={audience}
            onChange={(event) => setAudience(event.target.value as BroadcastAudience)}
          >
            <option value="all">Everyone</option>
            <option value="citizens">Citizens</option>
            <option value="responders">Responders</option>
          </NativeSelect>
        </div>
        {formError ? <p className="text-sm text-danger">{formError}</p> : null}
        <div className="flex gap-2">
          <Button type="submit" variant="danger" disabled={saving}>
            Send now
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={() => void create(false)}
          >
            Save draft
          </Button>
        </div>
      </form>

      {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}

      <div className="mt-5 space-y-3">
        {(data?.broadcasts ?? []).map((item) => (
          <article
            key={item.id}
            className="rounded-[20px] border border-white/6 bg-card p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-[17px] font-bold">{item.title}</h3>
              <Badge variant={severityVariant[item.severity]}>{item.severity}</Badge>
            </div>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.body}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {item.audience} ·{" "}
              {item.status === "sent"
                ? `${item.reach_count} reached · ${formatRelativeTime(item.sent_at ?? item.created_at)}`
                : "Draft"}
            </p>
            {item.status === "draft" ? (
              <Button
                className="mt-3"
                size="sm"
                variant="danger"
                disabled={sendingId === item.id}
                onClick={() => void send(item.id)}
              >
                Send broadcast
              </Button>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}
