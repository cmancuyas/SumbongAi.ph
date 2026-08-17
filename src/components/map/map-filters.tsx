"use client";

import { FILTER_CHIPS } from "@/lib/maps/geo";
import { PIN_COLORS } from "@/lib/maps/style";
import type { MapFilter } from "@/lib/maps/types";
import { cn } from "@/lib/utils";

export function MapFilters({
  value,
  onChange,
}: {
  value: MapFilter;
  onChange: (value: MapFilter) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Map pin filters"
      className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
    >
      {FILTER_CHIPS.map((chip) => {
        const active = value === chip.key;
        const color = chip.key === "all" ? "#2563EB" : PIN_COLORS[chip.key];

        return (
          <button
            key={chip.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(chip.key)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold",
              active ? "border-transparent text-white" : "border-border bg-surface/90 text-foreground backdrop-blur",
            )}
            style={active ? { backgroundColor: color } : undefined}
          >
            {chip.key !== "all" ? (
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: color }}
              />
            ) : null}
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
