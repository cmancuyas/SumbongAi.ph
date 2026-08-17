import { cn } from "@/lib/utils";

export function SeverityBadge({
  severity,
  className,
}: {
  severity: "critical" | "moderate" | "info";
  className?: string;
}) {
  const styles = {
    critical: "text-danger",
    moderate: "text-warning",
    info: "text-primary",
  } as const;

  const label = {
    critical: "Critical",
    moderate: "Moderate",
    info: "Update",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide uppercase",
        styles[severity],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {label[severity]}
    </span>
  );
}
