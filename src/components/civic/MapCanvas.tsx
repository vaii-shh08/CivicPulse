/**
 * Real interactive map of Delhi NCR (MapLibre + OpenFreeMap vector tiles, OpenStreetMap data).
 * Browser-only: load it with React.lazy behind <ClientOnly> (see LiveMap.tsx).
 */
import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import { useTheme } from "@/lib/theme";
import type { MapMarker } from "./LiveMap";

maplibregl.setWorkerUrl(workerUrl);

const STYLE = {
  dark: "https://tiles.openfreemap.org/styles/dark",
  light: "https://tiles.openfreemap.org/styles/positron",
};

/** Delhi, Noida and Ghaziabad in one view. */
const NCR_BOUNDS: [[number, number], [number, number]] = [
  [77.03, 28.5],
  [77.46, 28.72],
];

export default function MapCanvas({
  markers,
  onMarkerClick,
  onMapClick,
  resetKey = 0,
  focus,
}: {
  markers: MapMarker[];
  onMarkerClick?: (id: string) => void;
  onMapClick?: (pos: { lat: number; lng: number }) => void;
  resetKey?: number;
  focus?: { lat: number; lng: number; zoom: number } | null;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const { theme } = useTheme();
  const handlers = useRef({ onMarkerClick, onMapClick });
  handlers.current = { onMarkerClick, onMapClick };

  useEffect(() => {
    if (!el.current) return;
    const m = new maplibregl.Map({
      container: el.current,
      style: STYLE[theme],
      bounds: NCR_BOUNDS,
      fitBoundsOptions: { padding: 24 },
      attributionControl: { compact: true },
      cooperativeGestures: false,
    });
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    m.on("click", (e: maplibregl.MapMouseEvent) => handlers.current.onMapClick?.({ lat: e.lngLat.lat, lng: e.lngLat.lng }));
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
    };
    // created once; theme changes swap the style below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    map.current?.setStyle(STYLE[theme]);
  }, [theme]);

  useEffect(() => {
    if (resetKey) map.current?.fitBounds(NCR_BOUNDS, { padding: 24 });
  }, [resetKey]);

  const fk = focus ? `${focus.lat},${focus.lng},${focus.zoom}` : "";
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    if (focus) m.flyTo({ center: [focus.lng, focus.lat], zoom: focus.zoom, duration: 1200, essential: true });
    else if (fk === "" && m.loaded()) m.fitBounds(NCR_BOUNDS, { padding: 24, duration: 1000 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fk]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const made = markers.map((mk) => {
      const node = document.createElement("button");
      node.type = "button";
      node.setAttribute("aria-label", mk.label);
      node.title = mk.label;
      node.className = "civic-marker";
      node.innerHTML = mk.html;
      node.addEventListener("click", (e) => {
        e.stopPropagation();
        handlers.current.onMarkerClick?.(mk.id);
      });
      return new maplibregl.Marker({ element: node, anchor: mk.anchor ?? "center" }).setLngLat([mk.lng, mk.lat]).addTo(m);
    });
    return () => made.forEach((x) => x.remove());
  }, [markers]);

  return (
    <div className="absolute inset-0">
      <div ref={el} className="size-full" />
    </div>
  );
}
