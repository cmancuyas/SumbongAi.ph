import { MapPin, ThumbsUp } from "lucide-react";

import { formatRelativeTime } from "@/lib/data";
import type { CommunityUpdate } from "@/lib/feed-types";

export function CommunityCard({ update }: { update: CommunityUpdate }) {
  return (
    <article className="rounded-[20px] border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{update.author}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[12px] text-muted-foreground">
            <MapPin className="size-3" />
            {update.neighborhood}
          </p>
        </div>
        <p className="text-[11px] text-muted-foreground">
          {formatRelativeTime(update.postedAt)}
        </p>
      </div>
      <p className="mt-3 text-[14px] leading-6 text-foreground/90">{update.body}</p>
      <p className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-success">
        <ThumbsUp className="size-3.5" />
        {update.confirms} neighbors confirmed
      </p>
    </article>
  );
}
