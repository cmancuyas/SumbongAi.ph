"use client";

import { useEffect, useRef } from "react";
import { GoogleMap, useJsApiLoader } from "@react-google-maps/api";
import { MarkerClusterer, type Renderer } from "@googlemaps/markerclusterer";

import { CALAMBA_CENTER } from "@/lib/maps/geo";
import { googleMapsLoaderOptions } from "@/lib/maps/loader";
import { clusterIconUrl, DARK_MAP_STYLES, PIN_COLORS, pinIconUrl, userIconUrl } from "@/lib/maps/style";
import type { CommunityPin, RoutePreview } from "@/lib/maps/types";

const MAP_OPTIONS: google.maps.MapOptions = {
  disableDefaultUI: true,
  clickableIcons: false,
  gestureHandling: "greedy",
  styles: DARK_MAP_STYLES,
  minZoom: 11,
  maxZoom: 18,
};

const clusterRenderer: Renderer = {
  render({ count, position }) {
    return new google.maps.Marker({
      position,
      icon: {
        url: clusterIconUrl(count),
        scaledSize: new google.maps.Size(48, 48),
        anchor: new google.maps.Point(24, 24),
      },
      zIndex: Number(google.maps.Marker.MAX_ZINDEX) + count,
    });
  },
};

export function GoogleEmergencyMap({
  pins,
  selectedId,
  userLocation,
  route,
  onSelect,
  onMapReady,
}: {
  pins: CommunityPin[];
  selectedId: string | null;
  userLocation: { lat: number; lng: number } | null;
  route: RoutePreview | null;
  onSelect: (id: string) => void;
  onMapReady: (map: google.maps.Map) => void;
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
  const { isLoaded, loadError } = useJsApiLoader(googleMapsLoaderOptions(apiKey));

  const mapRef = useRef<google.maps.Map | null>(null);
  const clustererRef = useRef<MarkerClusterer | null>(null);
  const userMarkerRef = useRef<google.maps.Marker | null>(null);
  const directionsRef = useRef<google.maps.DirectionsRenderer | null>(null);

  useEffect(() => {
    const map = mapRef.current;
    if (!isLoaded || !map) return;

    clustererRef.current?.clearMarkers();
    clustererRef.current?.setMap(null);

    const markers = pins.map((pin) => {
      const marker = new google.maps.Marker({
        position: { lat: pin.lat, lng: pin.lng },
        title: pin.title,
        icon: {
          url: pinIconUrl(pin.color ?? PIN_COLORS[pin.category]),
          scaledSize: new google.maps.Size(
            pin.id === selectedId ? 50 : 40,
            pin.id === selectedId ? 64 : 52,
          ),
          anchor: new google.maps.Point(
            pin.id === selectedId ? 25 : 20,
            pin.id === selectedId ? 64 : 52,
          ),
        },
        zIndex: pin.id === selectedId ? 999 : 1,
      });
      marker.addListener("click", () => onSelect(pin.id));
      return marker;
    });

    clustererRef.current = new MarkerClusterer({
      map,
      markers,
      renderer: clusterRenderer,
    });

    return () => {
      clustererRef.current?.clearMarkers();
      clustererRef.current?.setMap(null);
    };
  }, [isLoaded, onSelect, pins, selectedId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!isLoaded || !map || !userLocation) return;

    if (!userMarkerRef.current) {
      userMarkerRef.current = new google.maps.Marker({
        map,
        position: userLocation,
        title: "You are here",
        icon: {
          url: userIconUrl(),
          scaledSize: new google.maps.Size(28, 28),
          anchor: new google.maps.Point(14, 14),
        },
        zIndex: 1000,
      });
    } else {
      userMarkerRef.current.setPosition(userLocation);
    }
  }, [isLoaded, userLocation]);

  useEffect(() => {
    const map = mapRef.current;
    if (!isLoaded || !map) return;

    if (!directionsRef.current) {
      directionsRef.current = new google.maps.DirectionsRenderer({
        suppressMarkers: true,
        polylineOptions: {
          strokeColor: "#2563EB",
          strokeWeight: 5,
          strokeOpacity: 0.9,
        },
      });
    }

    const renderer = directionsRef.current;
    if (route) {
      renderer.setMap(map);
      renderer.setDirections(route.result);
    } else {
      renderer.setMap(null);
    }
  }, [isLoaded, route]);

  if (loadError) {
    return (
      <div className="flex size-full items-center justify-center bg-[#0f172a] px-6 text-center text-sm text-muted-foreground">
        Google Maps failed to load. Check the API key and Maps JavaScript API.
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div
        className="size-full animate-pulse bg-[#0f172a]"
        aria-busy="true"
        aria-label="Loading map"
      />
    );
  }

  return (
    <GoogleMap
      mapContainerClassName="size-full"
      center={CALAMBA_CENTER}
      zoom={14}
      options={MAP_OPTIONS}
      onLoad={(map) => {
        mapRef.current = map;
        onMapReady(map);
      }}
    />
  );
}
