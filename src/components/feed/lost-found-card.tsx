import { MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatRelativeTime } from "@/lib/data";
import type { LostFoundItem } from "@/lib/feed-types";

export function LostFoundCard({ item }: { item: LostFoundItem }) {
  return (
    <article className="rounded-[20px] border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <Badge variant={item.status === "lost" ? "warning" : "success"}>
          {item.status}
        </Badge>
        <p className="text-[11px] text-muted-foreground">
          {formatRelativeTime(item.postedAt)}
        </p>
      </div>
      <h3 className="mt-3 text-[17px] leading-snug font-bold">{item.title}</h3>
      <p className="mt-1.5 text-[13px] leading-5 text-muted-foreground">
        {item.description}
      </p>
      <p className="mt-3 flex items-center gap-1.5 text-[13px] text-muted-foreground">
        <MapPin className="size-3.5" />
        {item.location}
      </p>
      <p className="mt-2 text-[12px] text-primary">{item.contactHint}</p>
    </article>
  );
}
