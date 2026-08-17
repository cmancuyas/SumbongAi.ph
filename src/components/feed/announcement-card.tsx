import { Megaphone } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatRelativeTime } from "@/lib/data";
import type { Announcement } from "@/lib/feed-types";

export function AnnouncementCard({ item }: { item: Announcement }) {
  const urgent = item.priority === "urgent";

  return (
    <article
      className={
        urgent
          ? "rounded-[20px] border border-warning/35 bg-warning/10 p-4"
          : "rounded-[20px] border border-border bg-card p-4"
      }
    >
      <div className="flex items-start justify-between gap-3">
        <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-primary">
          <Megaphone className="size-3.5" />
          {item.source}
        </div>
        <Badge variant={urgent ? "warning" : "info"}>
          {urgent ? "Urgent" : "Notice"}
        </Badge>
      </div>
      <h3 className="mt-3 text-[17px] leading-snug font-bold">{item.title}</h3>
      <p className="mt-1.5 text-[13px] leading-6 text-muted-foreground">
        {item.body}
      </p>
      <p className="mt-3 text-[11px] text-muted-foreground">
        {formatRelativeTime(item.postedAt)}
      </p>
    </article>
  );
}
