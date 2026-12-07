import { Suspense, lazy } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";

/** A marker on the real map. `html` is trusted markup built by our own code (never user text). */
export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  label: string;
  html: string;
  anchor?: "center" | "bottom";
}

const MapCanvas = lazy(() => import("./MapCanvas"));

function MapLoading() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-grid text-sm text-muted-foreground">
      <span className="flex items-center gap-2">
        <Loader2 className="size-4 animate-spin" /> Loading Delhi NCR map…
      </span>
    </div>
  );
}

export function LiveMap(props: {
  markers: MapMarker[];
  onMarkerClick?: (id: string) => void;
  onMapClick?: (pos: { lat: number; lng: number }) => void;
  resetKey?: number;
  focus?: { lat: number; lng: number; zoom: number } | null;
}) {
  return (
    <ClientOnly fallback={<MapLoading />}>
      <Suspense fallback={<MapLoading />}>
        <MapCanvas {...props} />
      </Suspense>
    </ClientOnly>
  );
}
