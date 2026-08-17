"use client";

import { RESPONDER_KIND_META } from "@/lib/respond/constants";
import { RESPONDER_KINDS, type ResponderKind } from "@/lib/respond/types";
import { cn } from "@/lib/utils";

export function UnitSwitcher({
  value,
  onChange,
  locked = false,
}: {
  value: ResponderKind;
  onChange: (kind: ResponderKind) => void;
  locked?: boolean;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {RESPONDER_KINDS.map((kind) => {
        const meta = RESPONDER_KIND_META[kind];
        const active = value === kind;
        return (
          <button
            key={kind}
            type="button"
            disabled={locked && !active}
            onClick={() => onChange(kind)}
            className={cn(
              "shrink-0 rounded-2xl border px-3 py-2 text-left transition-colors",
              active
                ? "border-transparent text-white"
                : "border-white/8 bg-card text-muted-foreground hover:text-foreground",
            )}
            style={
              active
                ? { backgroundColor: meta.color, boxShadow: `0 0 0 1px ${meta.color}` }
                : undefined
            }
          >
            <p className="text-[10px] font-bold tracking-[0.14em] uppercase">
              {meta.short}
            </p>
            <p className={cn("mt-0.5 text-[11px] leading-4", active ? "text-white/90" : "")}>
              {meta.label}
            </p>
          </button>
        );
      })}
    </div>
  );
}
