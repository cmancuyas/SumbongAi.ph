"use client";

import {
  Ambulance,
  CarFront,
  CircleHelp,
  Droplets,
  Flame,
  Shield,
} from "lucide-react";

import { SOS_TYPE_META, SOS_TYPES } from "@/lib/sos/constants";
import type { SosType } from "@/lib/sos/types";
import { cn } from "@/lib/utils";

const icons = {
  ambulance: Ambulance,
  fire: Flame,
  police: Shield,
  flood: Droplets,
  accident: CarFront,
  other: CircleHelp,
};

export function SosTypeGrid({
  value,
  onChange,
}: {
  value: SosType | null;
  onChange: (type: SosType) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {SOS_TYPES.map((type) => {
        const meta = SOS_TYPE_META[type];
        const Icon = icons[type];
        const active = value === type;

        return (
          <button
            key={type}
            type="button"
            onClick={() => onChange(type)}
            aria-pressed={active}
            aria-label={`${meta.label}: ${meta.detail}`}
            className={cn(
              "flex min-h-[112px] flex-col items-start justify-between rounded-[20px] border bg-card p-4 text-left",
              active ? "border-transparent" : "border-border",
            )}
            style={
              active
                ? {
                    backgroundColor: `${meta.color}18`,
                    boxShadow: `inset 0 0 0 1.5px ${meta.color}`,
                  }
                : undefined
            }
          >
            <span
              className="flex size-10 items-center justify-center rounded-2xl"
              style={{ backgroundColor: `${meta.color}22`, color: meta.color }}
            >
              <Icon className="size-5" />
            </span>
            <span>
              <span className="block text-base font-bold">{meta.label}</span>
              <span className="mt-0.5 block text-[12px] text-muted-foreground">
                {meta.detail}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
