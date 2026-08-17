"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Activity, Plus } from "lucide-react";

import { GoogleQuakeMap } from "@/components/quake/google-quake-map";
import { QuakeDetailsPanel } from "@/components/quake/quake-details-panel";
import { MapControls } from "@/components/map/map-controls";
import { LivePulse } from "@/components/realtime/live-pulse";
import { SearchBar } from "@/components/search-bar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { StatusAlert } from "@/components/ui/alert";
import { useQuakeMap, type MagnitudeFilter, type QuakeWindow } from "@/hooks/use-quake-map";
import { useRealtimeStatus } from "@/hooks/use-realtime-status";
import { FELT_INTENSITIES, FELT_INTENSITY_META } from "@/lib/quake/constants";
import { isGoogleMapsConfigured } from "@/lib/maps/geo";
import { cn } from "@/lib/utils";

const WINDOWS: { key: QuakeWindow; label: string }[] = [
  { key: "24h", label: "24h" },
  { key: "7d", label: "7d" },
  { key: "30d", label: "30d" },
];

const MAGS: { key: MagnitudeFilter; label: string }[] = [
  { key: "all", label: "All M" },
  { key: "3", label: "M3+" },
  { key: "4", label: "M4+" },
  { key: "5", label: "M5+" },
];

export function QuakeMapView() {
  const { live } = useRealtimeStatus();
  const feed = useQuakeMap();
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const configured = isGoogleMapsConfigured();

  const zoomBy = useCallback(
    (delta: number) => {
      if (!map) return;
      map.setZoom((map.getZoom() ?? 8) + delta);
    },
    [map],
  );

  const locateUser = useCallback(() => {
    feed.locate();
    if (!map) return;
    map.panTo(feed.origin);
    map.setZoom(12);
  }, [feed, map]);

  const fitVisible = useCallback(() => {
    if (!map) return;
    const bounds = new google.maps.LatLngBounds();
    feed.earthquakes.forEach((quake) => bounds.extend({ lat: quake.lat, lng: quake.lng }));
    feed.reports.forEach((report) => bounds.extend({ lat: report.lat, lng: report.lng }));
    bounds.extend(feed.origin);
    map.fitBounds(bounds, 56);
  }, [feed.earthquakes, feed.origin, feed.reports, map]);

  const selectedEarthquake =
    feed.selected?.kind === "epicenter"
      ? feed.earthquakes.find((row) => row.id === feed.selected?.id)
      : null;
  const selectedFelt =
    feed.selected?.kind === "felt" ? feed.reports.find((row) => row.id === feed.selected?.id) : null;
  const selectedDamage =
    feed.selected?.kind === "damage" ? feed.damage.find((row) => row.id === feed.selected?.id) : null;

  return (
    <div className="relative h-[calc(100dvh-118px)] overflow-hidden bg-[#0f172a]">
      {configured ? (
        <GoogleQuakeMap
          earthquakes={feed.earthquakes}
          reports={feed.showFelt ? feed.reports : []}
          damage={feed.damage}
          selectedId={feed.selected?.id ?? null}
          userLocation={feed.origin}
          showHeatmap={feed.showHeatmap}
          showFelt={feed.showFelt}
          onSelectEpicenter={(id) => feed.setSelected({ kind: "epicenter", id })}
          onSelectFelt={(id) => feed.setSelected({ kind: "felt", id })}
          onSelectDamage={(id) => feed.setSelected({ kind: "damage", id })}
          onMapReady={setMap}
        />
      ) : (
        <div className="flex size-full items-center justify-center px-6 text-center text-sm text-muted-foreground">
          Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to show the earthquake map.
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-3">
        <div className="pointer-events-auto space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-kicker text-white/70">Earthquake intelligence</p>
              <h1 className="flex items-center gap-2 text-lg font-bold text-white">
                <Activity className="size-5 text-warning" />
                Seismic map
              </h1>
            </div>
            <LivePulse live={live} />
          </div>
          <SearchBar
            value={feed.query}
            onChange={feed.setQuery}
            placeholder="Search location or magnitude…"
          />
          <div className="flex gap-2 overflow-x-auto pb-1">
            {WINDOWS.map((item) => (
              <Chip
                key={item.key}
                active={feed.window === item.key}
                onClick={() => feed.setWindow(item.key)}
              >
                {item.label}
              </Chip>
            ))}
            {MAGS.map((item) => (
              <Chip
                key={item.key}
                active={feed.minMag === item.key}
                onClick={() => feed.setMinMag(item.key)}
              >
                {item.label}
              </Chip>
            ))}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            <Chip active={feed.intensityFilter === "all"} onClick={() => feed.setIntensityFilter("all")}>
              All felt
            </Chip>
            {FELT_INTENSITIES.map((level) => (
              <Chip
                key={level}
                active={feed.intensityFilter === level}
                onClick={() => feed.setIntensityFilter(level)}
                color={FELT_INTENSITY_META[level].color}
              >
                {FELT_INTENSITY_META[level].label}
              </Chip>
            ))}
          </div>
          <div className="flex gap-2">
            <Chip active={feed.showHeatmap} onClick={() => feed.setShowHeatmap(!feed.showHeatmap)}>
              Heatmap
            </Chip>
            <Chip active={feed.showFelt} onClick={() => feed.setShowFelt(!feed.showFelt)}>
              Intensity pins
            </Chip>
          </div>
          {feed.error ? (
            <StatusAlert variant="warning" title="GPS unavailable">
              {feed.error}
            </StatusAlert>
          ) : null}
        </div>
      </div>

      <div className="pointer-events-none absolute right-3 bottom-40 z-10">
        <div className="pointer-events-auto">
          <MapControls
            onZoomIn={() => zoomBy(1)}
            onZoomOut={() => zoomBy(-1)}
            onLocate={locateUser}
            onFit={fitVisible}
          />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 space-y-2 px-3">
        {feed.selected && (selectedEarthquake || selectedFelt || selectedDamage) ? (
          <div className="pointer-events-auto">
            <QuakeDetailsPanel
              earthquake={selectedEarthquake}
              report={selectedFelt}
              damage={selectedDamage}
              onClose={() => feed.setSelected(null)}
            />
          </div>
        ) : null}
        <div className="pointer-events-auto flex items-center justify-between gap-3">
          <Badge variant="info" className="bg-card/95">
            {feed.earthquakes.length} epicenter{feed.earthquakes.length === 1 ? "" : "s"} ·{" "}
            {feed.reports.length} felt
          </Badge>
          <div className="flex gap-2">
            <Link
              href="/quake/dashboard"
              className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-2xl px-3")}
            >
              Intel
            </Link>
            <Link
              href="/quake/new"
              className={cn(buttonVariants({ variant: "default" }), "h-11 rounded-2xl px-4")}
            >
              <Plus className="size-4" />
              I felt it
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
  color,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  color?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-8 shrink-0 rounded-full px-3 text-[12px] font-semibold",
        active ? "text-white" : "bg-card/90 text-foreground",
      )}
      style={active ? { backgroundColor: color ?? "#2563EB" } : undefined}
    >
      {children}
    </button>
  );
}
