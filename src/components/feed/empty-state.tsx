"use client";

import {
  Bell,
  Inbox,
  MapPin,
  Megaphone,
  SearchX,
  Siren,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { FeedSection } from "@/lib/feed-types";

const copy: Record<
  FeedSection,
  { title: string; detail: string; icon: typeof Inbox }
> = {
  nearby: {
    title: "No nearby incidents",
    detail: "Nothing live within your current search. Stay ready — or file a report.",
    icon: MapPin,
  },
  emergency: {
    title: "No emergency reports",
    detail: "Citizen reports will land here as soon as they are filed.",
    icon: Siren,
  },
  community: {
    title: "No community updates",
    detail: "Neighbors have not posted in this view yet.",
    icon: Users,
  },
  "lost-found": {
    title: "No lost or found posts",
    detail: "Try another search, or check back after the next barangay sweep.",
    icon: Inbox,
  },
  announcements: {
    title: "No announcements",
    detail: "LGU and CDRRMO notices will appear here.",
    icon: Megaphone,
  },
};

export function FeedEmptyState({
  section,
  query,
  onClear,
  onRetry,
}: {
  section: FeedSection;
  query?: string;
  onClear?: () => void;
  onRetry?: () => void;
}) {
  const searched = Boolean(query?.trim());
  const Icon = searched ? SearchX : copy[section].icon;

  return (
    <div
      role="status"
      className="flex flex-col items-center rounded-[20px] border border-border bg-card px-5 py-12 text-center"
    >
      <div className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="size-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-foreground">
        {searched ? "No matches" : copy[section].title}
      </h3>
      <p className="mt-2 max-w-[260px] text-sm leading-6 text-muted-foreground">
        {searched
          ? `Nothing in this section matches “${query}”.`
          : copy[section].detail}
      </p>
      <div className="mt-5 flex gap-2">
        {searched && onClear ? (
          <Button variant="outline" onClick={onClear}>
            Clear search
          </Button>
        ) : null}
        {onRetry ? (
          <Button variant="secondary" onClick={onRetry}>
            Refresh feed
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function FeedErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center rounded-[20px] border border-danger/30 bg-danger/10 px-5 py-12 text-center"
    >
      <Bell className="size-6 text-danger" />
      <h3 className="mt-4 text-base font-semibold">Feed unavailable</h3>
      <p className="mt-2 max-w-[240px] text-sm text-muted-foreground">
        We could not load live community intel. Check your connection and try again.
      </p>
      <Button className="mt-5" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}
