"use client";

import { Flame, Droplets, TriangleAlert, ShieldAlert, Layers } from "lucide-react";

import type { FilterKey } from "@/lib/types";
import { cn } from "@/lib/utils";

const chips: {
  key: FilterKey;
  label: string;
  icon: typeof Layers;
  color: string;
}[] = [
  { key: "all", label: "All", icon: Layers, color: "#2563EB" },
  { key: "fire", label: "Fire", icon: Flame, color: "#EF4444" },
  { key: "flood", label: "Flood", icon: Droplets, color: "#2563EB" },
  { key: "accident", label: "Accident", icon: TriangleAlert, color: "#F59E0B" },
  { key: "crime", label: "Crime", icon: ShieldAlert, color: "#6366F1" },
];

export function FilterChips({
  value,
  onChange,
}: {
  value: FilterKey;
  onChange: (value: FilterKey) => void;
}) {
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
      {chips.map((chip) => {
        const active = value === chip.key;
        const Icon = chip.icon;

        return (
          <button
            key={chip.key}
            type="button"
            onClick={() => onChange(chip.key)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-colors",
              active
                ? "border-transparent text-white"
                : "border-border bg-card text-muted-foreground",
            )}
            style={
              active
                ? { backgroundColor: chip.color }
                : { color: chip.color, borderColor: `${chip.color}33` }
            }
          >
            <Icon className="size-3.5" strokeWidth={2.1} />
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
