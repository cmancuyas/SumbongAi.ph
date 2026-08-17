"use client";

import { useCallback, useState } from "react";
import { StatusAlert } from "@/components/ui/alert";
import { GoogleEmergencyMap } from "@/components/map/google-emergency-map";
import { MapControls } from "@/components/map/map-controls";
import { MapFilters } from "@/components/map/map-filters";
import { MapPinPreview } from "@/components/map/map-pin-preview";
import { SearchBar } from "@/components/search-bar";
import { LivePulse } from "@/components/realtime/live-pulse";
import { useCommunityMap } from "@/hooks/use-community-map";
import { useRealtimeStatus } from "@/hooks/use-realtime-status";
import { CALAMBA_CENTER, isGoogleMapsConfigured, NEARBY_RADIUS_KM } from "@/lib/maps/geo";
import { CITY } from "@/lib/data";
import type { RoutePreview } from "@/lib/maps/types";
import { cn } from "@/lib/utils";

export function MapView() {
  const { live } = useRealtimeStatus();
  const feed = useCommunityMap();
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [route, setRoute] = useState<RoutePreview | null>(null);
  const [routing, setRouting] = useState(false);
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
    if (!map || feed.visiblePins.length === 0) return;
    const bounds = new google.maps.LatLngBounds();
    feed.visiblePins.forEach((pin) => bounds.extend({ lat: pin.lat, lng: pin.lng }));
    bounds.extend(feed.origin);
    map.fitBounds(bounds, 56);
  }, [feed.origin, feed.visiblePins, map]);

  const previewRoute = useCallback(async () => {
    if (!feed.selected || typeof google === "undefined") return;
    setRouting(true);
    try {
      const service = new google.maps.DirectionsService();
      const result = await service.route({
        origin: feed.origin,
        destination: { lat: feed.selected.lat, lng: feed.selected.lng },
        travelMode: google.maps.TravelMode.DRIVING,
      });
      const leg = result.routes[0]?.legs[0];
      setRoute({
        result,
        distanceText: leg?.distance?.text ?? "",
        durationText: leg?.duration?.text ?? "",
      });
      if (result.routes[0]?.bounds) {
        map?.fitBounds(result.routes[0].bounds, 48);
      }
    } catch {
      setRoute(null);
    } finally {
      setRouting(false);
    }
  }, [feed.origin, feed.selected, map]);

  return (
    <div className="relative h-[calc(100dvh-118px)] overflow-hidden bg-[#0f172a]">
      {configured ? (
        <GoogleEmergencyMap
          pins={feed.visiblePins}
          selectedId={feed.selectedId}
          userLocation={feed.origin}
          route={route}
          onSelect={(id) => {
            setRoute(null);
            feed.setSelectedId(id);
          }}
          onMapReady={setMap}
        />
      ) : (
        <div className="absolute inset-0 bg-[#0f172a]" />
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-4 pt-4">
        <div className="pointer-events-auto">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <p className="text-kicker">Community emergency map</p>
              <p className="mt-1 text-lg font-bold">{CITY.name}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <LivePulse live={live} />
              <button
                type="button"
                aria-pressed={feed.nearbyOnly}
                onClick={() => feed.setNearbyOnly((value) => !value)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[12px] font-semibold backdrop-blur",
                  feed.nearbyOnly
                    ? "border-transparent bg-primary text-white"
                    : "border-border bg-surface/90 text-foreground",
                )}
              >
                Nearby {NEARBY_RADIUS_KM} km
              </button>
            </div>
          </div>
          <SearchBar
            value={feed.query}
            onChange={feed.setQuery}
            placeholder="Search pins, streets, barangay"
          />
          <div className="mt-3">
            <MapFilters
              value={feed.filter}
              onChange={(value) => {
                setRoute(null);
                feed.setFilter(value);
              }}
            />
          </div>
        </div>
      </div>

      <div className="absolute top-1/3 right-3 z-20">
        <MapControls
          onZoomIn={() => zoomBy(1)}
          onZoomOut={() => zoomBy(-1)}
          onLocate={locateUser}
          onFit={fitVisible}
        />
      </div>

      <div className="absolute inset-x-0 bottom-0 z-20 px-4 pb-3">
        {!configured ? (
          <div className="mb-3">
            <StatusAlert variant="warning" title="Add a Google Maps key">
              Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to enable clustering, GPS, and route preview.
            </StatusAlert>
          </div>
        ) : null}
        <p className="mb-2 text-center text-[11px] text-white/55">
          {feed.visiblePins.length} pins · {CALAMBA_CENTER.lat.toFixed(3)}° N
        </p>
        {feed.selected ? (
          <MapPinPreview
            pin={feed.selected}
            route={route}
            routing={routing}
            onRoute={() => void previewRoute()}
            onClearRoute={() => setRoute(null)}
          />
        ) : (
          <div className="rounded-[20px] border border-border bg-card/95 p-4 text-sm text-muted-foreground">
            No incidents match this filter.
          </div>
        )}
      </div>
    </div>
  );
}
