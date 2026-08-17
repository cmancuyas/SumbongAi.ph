"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Flame,
  Droplets,
  ShieldAlert,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import { LivePulse } from "@/components/realtime/live-pulse";
import { SeverityBadge } from "@/components/severity-badge";
import { useRealtimeEvent } from "@/hooks/use-realtime";
import { useRealtimeStatus } from "@/hooks/use-realtime-status";
import { notifications as seed } from "@/lib/data";
import { ALL_REALTIME_EVENTS } from "@/lib/realtime/events";
import { eventToNotification } from "@/lib/realtime/map-ui";
import type { AppNotification } from "@/lib/types";
import { cn } from "@/lib/utils";

const icons = {
  fire: Flame,
  flood: Droplets,
  accident: TriangleAlert,
  crime: ShieldAlert,
  system: Sparkles,
};

const colors = {
  fire: "#EF4444",
  flood: "#2563EB",
  accident: "#F59E0B",
  crime: "#6366F1",
  system: "#94A3B8",
};

export function NotificationsList() {
  const { live } = useRealtimeStatus();
  const [items, setItems] = useState(seed);
  const unread = items.filter((item) => item.unread).length;

  useRealtimeEvent(ALL_REALTIME_EVENTS, (event) => {
    const next = eventToNotification(event);
    if (!next) return;
    setItems((current) => [next, ...current.filter((row) => row.id !== next.id)]);
  });

  return (
    <div className="px-4 pt-6">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
            Real-time alerts
          </p>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight text-white">
            Notifications
          </h1>
        </div>
        <div className="flex flex-col items-end gap-2">
          <LivePulse live={live} />
          <button
            type="button"
            className="text-[13px] font-semibold text-primary"
            onClick={() =>
              setItems((current) =>
                current.map((item) => ({ ...item, unread: false })),
              )
            }
          >
            Mark all read
          </button>
        </div>
      </div>

      <div className="mb-4 flex items-center gap-2 rounded-2xl border border-white/6 bg-card px-3 py-2.5 text-sm text-muted-foreground">
        <Bell className="size-4 text-primary" />
        {unread} unread dispatch {unread === 1 ? "alert" : "alerts"}
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <NotificationRow
            key={item.id}
            item={item}
            onRead={() =>
              setItems((current) =>
                current.map((row) =>
                  row.id === item.id ? { ...row, unread: false } : row,
                ),
              )
            }
          />
        ))}
      </div>
    </div>
  );
}

function NotificationRow({
  item,
  onRead,
}: {
  item: AppNotification;
  onRead: () => void;
}) {
  const Icon = icons[item.type];
  const color = colors[item.type];
  const content = (
    <article
      className={cn(
        "flex gap-3 rounded-[20px] border bg-card p-4",
        item.unread
          ? "unread-glow border-sos/40"
          : "border-white/6",
      )}
    >
      <div
        className="relative flex size-11 shrink-0 items-center justify-center rounded-2xl"
        style={{ backgroundColor: `${color}1f`, color }}
      >
        <Icon className="size-5" />
        {item.unread ? (
          <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-danger" />
        ) : null}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-[15px] leading-snug font-bold text-white">
            {item.title}
          </h2>
          <SeverityBadge severity={item.severity} className="shrink-0" />
        </div>
        <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
          {item.snippet}
        </p>
        <p className="mt-2 text-[11px] text-muted-foreground">{item.time}</p>
      </div>
    </article>
  );

  const href = item.href ?? (item.incidentId ? `/incidents/${item.incidentId}` : null);

  if (!href) {
    return (
      <button type="button" className="w-full text-left" onClick={onRead}>
        {content}
      </button>
    );
  }

  return (
    <Link href={href} onClick={onRead}>
      {content}
    </Link>
  );
}
