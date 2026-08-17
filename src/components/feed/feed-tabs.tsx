"use client";

import {
  Megaphone,
  MapPin,
  Siren,
} from "lucide-react";

import type { FeedSection } from "@/lib/feed-types";
import { FEED_SECTIONS } from "@/lib/feed";
import { cn } from "@/lib/utils";

const icons = {
  nearby: MapPin,
  emergency: Siren,
  announcements: Megaphone,
} as const;

export function FeedTabs({
  value,
  counts,
  onChange,
}: {
  value: FeedSection;
  counts: Record<FeedSection, number>;
  onChange: (section: FeedSection) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Home feed sections"
      className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
    >
      {FEED_SECTIONS.map((tab) => {
        const active = value === tab.key;
        const Icon = icons[tab.key];

        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={`feed-panel-${tab.key}`}
            id={`feed-tab-${tab.key}`}
            onClick={() => onChange(tab.key)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-colors",
              active
                ? "border-transparent bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground",
            )}
          >
            <Icon className="size-3.5" strokeWidth={2.1} />
            {tab.label}
            <span
              className={cn(
                "rounded-full px-1.5 text-[10px]",
                active ? "bg-white/20 text-white" : "bg-muted text-muted-foreground",
              )}
            >
              {counts[tab.key]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
