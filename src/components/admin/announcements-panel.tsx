"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { adminRequest, useAdminFetch } from "@/hooks/use-admin-api";
import { useRealtimeRefresh } from "@/hooks/use-realtime-refresh";
import { REALTIME_EVENTS } from "@/lib/realtime/events";
import type {
  AdminAnnouncement,
  AnnouncementPriority,
  PublishStatus,
} from "@/lib/admin/types";
import { formatRelativeTime } from "@/lib/data";

export function AnnouncementsPanel() {
  const { data, error, setData, reload } = useAdminFetch<{
    announcements: AdminAnnouncement[];
  }>("/api/admin/announcements");
  useRealtimeRefresh([REALTIME_EVENTS.ANNOUNCEMENT_POSTED], reload);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [source, setSource] = useState("Barangay Hall");
  const [priority, setPriority] = useState<AnnouncementPriority>("normal");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function publish(status: PublishStatus) {
    setSaving(true);
    setFormError(null);
    try {
      const payload = await adminRequest<{ announcement: AdminAnnouncement }>(
        "/api/admin/announcements",
        {
          method: "POST",
          body: JSON.stringify({ title, body, source, priority, status }),
        },
      );
      setData((current) => ({
        announcements: [payload.announcement, ...(current?.announcements ?? [])],
      }));
      setTitle("");
      setBody("");
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  async function setStatus(id: string, status: PublishStatus) {
    const payload = await adminRequest<{ announcement: AdminAnnouncement }>(
      `/api/admin/announcements/${id}`,
      { method: "PATCH", body: JSON.stringify({ status }) },
    );
    setData((current) =>
      current
        ? {
            announcements: current.announcements.map((row) =>
              row.id === id ? payload.announcement : row,
            ),
          }
        : current,
    );
  }

  async function remove(id: string) {
    await adminRequest(`/api/admin/announcements/${id}`, { method: "DELETE" });
    setData((current) =>
      current
        ? { announcements: current.announcements.filter((row) => row.id !== id) }
        : current,
    );
  }

  return (
    <div>
      <p className="text-kicker">Public notices</p>
      <h2 className="mt-1 text-[28px] font-bold tracking-tight">Announcements</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Publish barangay news to the community feed. Urgent notices highlight in amber.
      </p>

      <form
        className="mt-5 space-y-3 rounded-[20px] border border-white/6 bg-card p-4"
        onSubmit={(event) => {
          event.preventDefault();
          void publish("published");
        }}
      >
        <Input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Headline"
          required
        />
        <Textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Details for residents"
          required
        />
        <div className="grid gap-2 sm:grid-cols-2">
          <Input
            value={source}
            onChange={(event) => setSource(event.target.value)}
            placeholder="Source"
          />
          <NativeSelect
            value={priority}
            onChange={(event) =>
              setPriority(event.target.value as AnnouncementPriority)
            }
          >
            <option value="normal">Normal</option>
            <option value="urgent">Urgent</option>
          </NativeSelect>
        </div>
        {formError ? <p className="text-sm text-danger">{formError}</p> : null}
        <div className="flex gap-2">
          <Button type="submit" disabled={saving}>
            Publish
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={() => void publish("draft")}
          >
            Save draft
          </Button>
        </div>
      </form>

      {error ? (
        <p className="mt-4 text-sm text-danger">
          {error}{" "}
          <button className="font-semibold text-primary" onClick={() => void reload()}>
            Retry
          </button>
        </p>
      ) : null}

      <div className="mt-5 space-y-3">
        {(data?.announcements ?? []).map((item) => (
          <article
            key={item.id}
            className="rounded-[20px] border border-white/6 bg-card p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-primary">{item.source}</p>
                <h3 className="mt-1 text-[17px] font-bold">{item.title}</h3>
              </div>
              <div className="flex gap-2">
                <Badge variant={item.priority === "urgent" ? "warning" : "info"}>
                  {item.priority}
                </Badge>
                <Badge variant={item.status === "published" ? "success" : "outline"}>
                  {item.status}
                </Badge>
              </div>
            </div>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.body}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {formatRelativeTime(item.created_at)}
            </p>
            <div className="mt-3 flex gap-2">
              {item.status === "draft" ? (
                <Button size="sm" onClick={() => void setStatus(item.id, "published")}>
                  Publish
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void setStatus(item.id, "draft")}
                >
                  Unpublish
                </Button>
              )}
              <Button
                size="sm"
                variant="destructive"
                onClick={() => void remove(item.id)}
              >
                Delete
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
