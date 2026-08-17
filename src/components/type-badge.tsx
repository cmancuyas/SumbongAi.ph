import { Flame, Droplets, TriangleAlert, ShieldAlert } from "lucide-react";

import type { IncidentType } from "@/lib/types";
import { TYPE_META } from "@/lib/data";
import { cn } from "@/lib/utils";

const icons = {
  fire: Flame,
  flood: Droplets,
  accident: TriangleAlert,
  crime: ShieldAlert,
};

export function TypeBadge({
  type,
  className,
}: {
  type: IncidentType;
  className?: string;
}) {
  const Icon = icons[type];
  const meta = TYPE_META[type];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[10px] font-bold tracking-[0.14em] uppercase",
        className,
      )}
      style={{
        color: meta.color,
        borderColor: `${meta.color}66`,
        backgroundColor: `${meta.color}14`,
      }}
    >
      <Icon className="size-3" strokeWidth={2.2} />
      {meta.label}
    </span>
  );
}
