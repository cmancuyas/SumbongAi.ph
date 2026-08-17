import type { Libraries } from "@react-google-maps/api";

export const GOOGLE_MAPS_LOADER_ID = "sumbongai-community-map";

export const GOOGLE_MAPS_LIBRARIES: Libraries = ["visualization"];

export function googleMapsLoaderOptions(apiKey: string) {
  return {
    googleMapsApiKey: apiKey,
    id: GOOGLE_MAPS_LOADER_ID,
    libraries: GOOGLE_MAPS_LIBRARIES,
  };
}
