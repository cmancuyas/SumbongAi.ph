"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Plus, Waves } from "lucide-react";

import { FloodDetailsModal } from "@/components/flood/flood-details-modal";
import { GoogleEmergencyMap } from "@/components/map/google-emergency-map";
import { MapControls } from "@/components/map/map-controls";
import { LivePulse } from "@/components/realtime/live-pulse";
import { SearchBar } from "@/components/search-bar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { StatusAlert } from "@/components/ui/alert";
import { useFloodMap } from "@/hooks/use-flood-map";
import { useRealtimeStatus } from "@/hooks/use-realtime-status";
import { FLOOD_LEVEL_META } from "@/lib/flood/constants";
import { isGoogleMapsConfigured } from "@/lib/maps/geo";
import { cn } from "@/lib/utils";

export function FloodMapView() {
  const { live } = useRealtimeStatus();
  const feed = useFloodMap();
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const configured = isGoogleMapsConfigured();

  const zoomBy = useCallback(
    (delta: number) => {
      if (!map) return;
      map.setZoom((map.getZoom() ?? 14) + delta);
    },
    [map],
  );

  const locateUser = useCallback(() => {
    feed.locate();
    if (!map) return;
    map.panTo(feed.origin);
    map.setZoom(15);
  }, [feed, map]);

  const fitVisible = useCallback(() => {
    if (!map || feed.pins.length === 0) return;
    const bounds = new google.maps.LatLngBounds();
    feed.pins.forEach((pin) => bounds.extend({ lat: pin.lat, lng: pin.lng }));
    bounds.extend(feed.origin);
    map.fitBounds(bounds, 56);
  }, [feed.origin, feed.pins, map]);

  return (
    <div className="relative h-[calc(100dvh-118px)] overflow-hidden bg-[#0f172a]">
      {configured ? (
        <GoogleEmergencyMap
          pins={feed.pins}
          selectedId={feed.selectedId ? `flood-${feed.selectedId}` : null}
          userLocation={feed.origin}
          route={null}
          onSelect={(id) => {
            feed.setSelectedId(id.replace(/^flood-/, ""));
            setModalOpen(true);
          }}
          onMapReady={setMap}
        />
      ) : (
        <div className="flex size-full items-center justify-center px-6 text-center text-sm text-muted-foreground">
          Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to show the flood map.
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-3">
        <div className="pointer-events-auto space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-kicker text-white/70">Live flood map</p>
              <h1 className="flex items-center gap-2 text-lg font-bold text-white">
                <Waves className="size-5 text-[#38BDF8]" />
                Flood watch
              </h1>
            </div>
            <LivePulse live={live} />
          </div>
          <SearchBar
            value={feed.query}
            onChange={feed.setQuery}
            placeholder="Search streets or flood level…"
          />
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => feed.setLevelFilter("all")}
              className={cn(
                "h-8 shrink-0 rounded-full px-3 text-[12px] font-semibold",
                feed.levelFilter === "all" ? "bg-primary text-white" : "bg-card/90 text-foreground",
              )}
            >
              All
            </button>
            {feed.levels.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => feed.setLevelFilter(level)}
                className={cn(
                  "h-8 shrink-0 rounded-full px-3 text-[12px] font-semibold",
                  feed.levelFilter === level ? "text-white" : "bg-card/90 text-foreground",
                )}
                style={
                  feed.levelFilter === level
                    ? { backgroundColor: FLOOD_LEVEL_META[level].color }
                    : undefined
                }
              >
                {FLOOD_LEVEL_META[level].label}
              </button>
            ))}
          </div>
          {feed.error ? (
            <StatusAlert variant="warning" title="GPS unavailable">
              {feed.error}
            </StatusAlert>
          ) : null}
        </div>
      </div>

      <div className="pointer-events-none absolute right-3 bottom-24 z-10">
        <div className="pointer-events-auto">
          <MapControls onZoomIn={() => zoomBy(1)} onZoomOut={() => zoomBy(-1)} onLocate={locateUser} onFit={fitVisible} />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 px-3">
        <div className="pointer-events-auto flex items-center justify-between gap-3">
          <Badge variant="info" className="bg-card/95">
            {feed.pins.length} flood pin{feed.pins.length === 1 ? "" : "s"}
          </Badge>
          <Link
            href="/flood/new"
            className={cn(buttonVariants({ variant: "default" }), "h-11 rounded-2xl px-4")}
          >
            <Plus className="size-4" />
            Report flood
          </Link>
        </div>
      </div>

      {modalOpen && feed.selectedId ? (
        <FloodDetailsModal
          reportId={feed.selectedId}
          onClose={() => setModalOpen(false)}
        />
      ) : null}
    </div>
  );
}
