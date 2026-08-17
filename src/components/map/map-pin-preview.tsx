"use client";

import Link from "next/link";
import { MapPin, Navigation, Route } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import type { LocatedPin } from "@/hooks/use-community-map";
import { formatRelativeTime } from "@/lib/data";
import { incidentHref } from "@/lib/incident-href";
import { PIN_COLORS, PIN_LABELS } from "@/lib/maps/style";
import type { RoutePreview } from "@/lib/maps/types";
import { cn } from "@/lib/utils";

export function MapPinPreview({
  pin,
  route,
  routing,
  onRoute,
  onClearRoute,
}: {
  pin: LocatedPin;
  route: RoutePreview | null;
  routing: boolean;
  onRoute: () => void;
  onClearRoute: () => void;
}) {
  const href = pin.href ?? (pin.incidentId ? incidentHref(pin.incidentId) : "/sos");

  return (
    <article className="rounded-[20px] border border-border bg-card/95 p-4 shadow-lg backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <Badge
          className="border-transparent text-white"
          style={{ backgroundColor: PIN_COLORS[pin.category] }}
        >
          {PIN_LABELS[pin.category]}
        </Badge>
        <p className="text-[11px] text-muted-foreground">
          {formatRelativeTime(pin.reportedAt)}
        </p>
      </div>
      <h3 className="mt-2 text-[16px] leading-snug font-bold">{pin.title}</h3>
      <p className="mt-1.5 flex items-start gap-1.5 text-[13px] text-muted-foreground">
        <MapPin className="mt-0.5 size-3.5 shrink-0" />
        {pin.address}
      </p>
      <p className="mt-2 text-[12px] text-muted-foreground">
        {pin.distanceKm.toFixed(1)} km away
        {route ? ` · ${route.durationText} · ${route.distanceText}` : ""}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button
          variant={route ? "secondary" : "default"}
          className="h-10 rounded-xl"
          disabled={routing}
          onClick={route ? onClearRoute : onRoute}
        >
          <Route className="size-4" />
          {routing ? "Routing…" : route ? "Clear route" : "Route preview"}
        </Button>
        <Link
          href={href}
          className={cn(buttonVariants({ variant: "outline" }), "h-10 rounded-xl")}
        >
          <Navigation className="size-4" />
          Open
        </Link>
      </div>
    </article>
  );
}
