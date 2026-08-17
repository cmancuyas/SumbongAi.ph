import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: string;
  detail?: string;
  icon: LucideIcon;
  tone?: "primary" | "success" | "warning" | "danger";
}) {
  const tones = {
    primary: "bg-primary/15 text-primary",
    success: "bg-success/15 text-success",
    warning: "bg-warning/15 text-warning",
    danger: "bg-danger/15 text-danger",
  } as const;

  return (
    <article className="rounded-[20px] border border-white/6 bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <div className={cn("flex size-9 items-center justify-center rounded-2xl", tones[tone])}>
          <Icon className="size-4" />
        </div>
      </div>
      <p className="mt-3 text-[28px] leading-none font-bold tracking-tight text-white">
        {value}
      </p>
      {detail ? (
        <p className="mt-2 text-[12px] text-muted-foreground">{detail}</p>
      ) : null}
    </article>
  );
}
