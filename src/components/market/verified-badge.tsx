import { BadgeCheck } from "lucide-react";

import { cn } from "@/lib/utils";

export function VerifiedSellerBadge({
  verified,
  className,
}: {
  verified: boolean;
  className?: string;
}) {
  if (!verified) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/15 px-2 py-0.5 text-[10px] font-bold tracking-wide text-success uppercase",
        className,
      )}
    >
      <BadgeCheck className="size-3" />
      Verified
    </span>
  );
}
