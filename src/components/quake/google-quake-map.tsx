"use client";

import { useEffect, useRef } from "react";
import { GoogleMap, useJsApiLoader } from "@react-google-maps/api";
import { MarkerClusterer, type Renderer } from "@googlemaps/markerclusterer";

import { CALAMBA_CENTER } from "@/lib/maps/geo";
import { googleMapsLoaderOptions } from "@/lib/maps/loader";
import { DARK_MAP_STYLES, clusterIconUrl, userIconUrl } from "@/lib/maps/style";
import {
  DAMAGE_META,
  FELT_INTENSITY_META,
  epicenterIconUrl,
  intensityDotUrl,
} from "@/lib/quake/constants";
import type { Earthquake, EarthquakeDamageReport, EarthquakeReport } from "@/lib/quake/types";

const MAP_OPTIONS: google.maps.MapOptions = {
  disableDefaultUI: true,
  clickableIcons: false,
  gestureHandling: "greedy",
  styles: DARK_MAP_STYLES,
  minZoom: 5,
  maxZoom: 16,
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

export function GoogleQuakeMap({
  earthquakes,
  reports,
  damage,
  selectedId,
  userLocation,
  showHeatmap,
  showFelt,
  onSelectEpicenter,
  onSelectFelt,
  onSelectDamage,
  onMapReady,
}: {
  earthquakes: Earthquake[];
  reports: EarthquakeReport[];
  damage: EarthquakeDamageReport[];
  selectedId: string | null;
  userLocation: { lat: number; lng: number } | null;
  showHeatmap: boolean;
  showFelt: boolean;
  onSelectEpicenter: (id: string) => void;
  onSelectFelt: (id: string) => void;
  onSelectDamage: (id: string) => void;
  onMapReady: (map: google.maps.Map) => void;
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
  const { isLoaded, loadError } = useJsApiLoader(googleMapsLoaderOptions(apiKey));
  const mapRef = useRef<google.maps.Map | null>(null);
  const epicenterRef = useRef<google.maps.Marker[]>([]);
  const damageRef = useRef<google.maps.Marker[]>([]);
  const clustererRef = useRef<MarkerClusterer | null>(null);
  const heatmapRef = useRef<{ setMap: (next: google.maps.Map | null) => void } | null>(null);
  const userMarkerRef = useRef<google.maps.Marker | null>(null);

  useEffect(() => {
    const map = mapRef.current;
    if (!isLoaded || !map) return;

    epicenterRef.current.forEach((marker) => marker.setMap(null));
    epicenterRef.current = earthquakes.map((quake) => {
      const size = Math.round(40 + Math.max(0, quake.magnitude - 2) * 6);
      const marker = new google.maps.Marker({
        map,
        position: { lat: quake.lat, lng: quake.lng },
        title: `M${quake.magnitude.toFixed(1)} · ${quake.location_label}`,
        icon: {
          url: epicenterIconUrl(quake.alert_level === "warning" ? "#EF4444" : "#F59E0B"),
          scaledSize: new google.maps.Size(size, size),
          anchor: new google.maps.Point(size / 2, size / 2),
        },
        zIndex: 400 + Math.round(quake.magnitude * 10),
      });
      marker.addListener("click", () => onSelectEpicenter(quake.id));
      return marker;
    });

    return () => {
      epicenterRef.current.forEach((marker) => marker.setMap(null));
      epicenterRef.current = [];
    };
  }, [earthquakes, isLoaded, onSelectEpicenter]);

  useEffect(() => {
    const map = mapRef.current;
    if (!isLoaded || !map) return;

    clustererRef.current?.clearMarkers();
    clustererRef.current?.setMap(null);

    if (!showFelt) {
      clustererRef.current = null;
      return;
    }

    const markers = reports.map((report) => {
      const marker = new google.maps.Marker({
        position: { lat: report.lat, lng: report.lng },
        title: FELT_INTENSITY_META[report.intensity].label,
        icon: {
          url: intensityDotUrl(FELT_INTENSITY_META[report.intensity].color),
          scaledSize: new google.maps.Size(report.id === selectedId ? 34 : 28, report.id === selectedId ? 34 : 28),
          anchor: new google.maps.Point(14, 14),
        },
        zIndex: 50,
      });
      marker.addListener("click", () => onSelectFelt(report.id));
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
  }, [isLoaded, onSelectFelt, reports, selectedId, showFelt]);

  useEffect(() => {
    const map = mapRef.current;
    if (!isLoaded || !map) return;

    damageRef.current.forEach((marker) => marker.setMap(null));
    damageRef.current = damage
      .filter((row) => row.damage !== "no_damage")
      .map((row) => {
        const marker = new google.maps.Marker({
          map,
          position: { lat: row.lat, lng: row.lng },
          title: DAMAGE_META[row.damage].label,
          icon: {
            url: intensityDotUrl(DAMAGE_META[row.damage].color),
            scaledSize: new google.maps.Size(22, 22),
            anchor: new google.maps.Point(11, 11),
          },
          zIndex: 80,
        });
        marker.addListener("click", () => onSelectDamage(row.id));
        return marker;
      });

    return () => {
      damageRef.current.forEach((marker) => marker.setMap(null));
      damageRef.current = [];
    };
  }, [damage, isLoaded, onSelectDamage]);

  useEffect(() => {
    const map = mapRef.current;
    if (!isLoaded || !map || typeof google === "undefined") return;
    heatmapRef.current?.setMap(null);
    heatmapRef.current = null;

    const HeatmapLayer = (
      google.maps as unknown as {
        visualization?: {
          HeatmapLayer: new (opts: {
            data: { location: google.maps.LatLng; weight: number }[];
            radius: number;
            opacity: number;
            gradient: string[];
          }) => { setMap: (next: google.maps.Map | null) => void };
        };
      }
    ).visualization?.HeatmapLayer;

    if (!showHeatmap || !HeatmapLayer || reports.length === 0) return;

    heatmapRef.current = new HeatmapLayer({
      data: reports.map((report) => ({
        location: new google.maps.LatLng(report.lat, report.lng),
        weight: FELT_INTENSITY_META[report.intensity].weight,
      })),
      radius: 42,
      opacity: 0.7,
      gradient: [
        "rgba(15,23,42,0)",
        "#FDE68A",
        "#FBBF24",
        "#F59E0B",
        "#EA580C",
        "#B91C1C",
      ],
    });
    heatmapRef.current.setMap(map);

    return () => {
      heatmapRef.current?.setMap(null);
      heatmapRef.current = null;
    };
  }, [isLoaded, reports, showHeatmap]);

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

  if (loadError) {
    return (
      <div className="flex size-full items-center justify-center bg-[#0f172a] px-6 text-center text-sm text-muted-foreground">
        Google Maps failed to load. Check the API key and Maps JavaScript API.
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="size-full animate-pulse bg-[#0f172a]" aria-busy="true" aria-label="Loading map" />
    );
  }

  return (
    <GoogleMap
      mapContainerClassName="size-full"
      center={CALAMBA_CENTER}
      zoom={8}
      options={MAP_OPTIONS}
      onLoad={(map) => {
        mapRef.current = map;
        onMapReady(map);
      }}
    />
  );
}
