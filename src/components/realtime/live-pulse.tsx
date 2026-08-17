import { cn } from "@/lib/utils";

export function LivePulse({
  live,
  syncedAt,
  connectingLabel = "Connecting",
}: {
  live: boolean;
  syncedAt?: number | string | null;
  connectingLabel?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
        live
          ? "border-success/30 bg-success/10 text-success"
          : "border-white/10 bg-muted text-muted-foreground",
      )}
    >
      <span
        className={cn("size-1.5 rounded-full bg-current", live && "animate-pulse")}
      />
      {live ? "Live" : connectingLabel}
      {syncedAt ? (
        <span className="font-normal text-current/70">
          {new Date(syncedAt).toLocaleTimeString("en-PH", {
            hour: "numeric",
            minute: "2-digit",
          })}
        </span>
      ) : null}
    </span>
  );
}
