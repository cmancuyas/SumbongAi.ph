"use client";

import { FLOOD_LEVELS, FLOOD_LEVEL_META } from "@/lib/flood/constants";
import type { FloodLevel } from "@/lib/flood/types";
import { cn } from "@/lib/utils";

export function FloodLevelPicker({
  value,
  onChange,
}: {
  value: FloodLevel | null;
  onChange: (level: FloodLevel) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Flood level">
      {FLOOD_LEVELS.map((level) => {
        const meta = FLOOD_LEVEL_META[level];
        const selected = value === level;
        return (
          <button
            key={level}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(level)}
            className={cn(
              "min-h-[88px] rounded-[20px] border px-3 py-3 text-left transition-colors",
              selected
                ? "border-transparent text-white"
                : "border-border bg-card text-foreground hover:bg-muted/40",
            )}
            style={selected ? { backgroundColor: meta.color } : undefined}
          >
            <p className="text-[11px] font-semibold tracking-wide uppercase opacity-80">
              Level {meta.rank}
            </p>
            <p className="mt-1 text-sm font-bold">{meta.label}</p>
            <p
              className={cn(
                "mt-1 text-[11px] leading-4",
                selected ? "text-white/85" : "text-muted-foreground",
              )}
            >
              {meta.detail}
            </p>
          </button>
        );
      })}
    </div>
  );
}
