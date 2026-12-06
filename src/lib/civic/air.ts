import { queryOptions } from "@tanstack/react-query";

/** Real air quality stations we query from Open-Meteo (free, keyless). */
export const AIR_POINTS = [
  { name: "Connaught Place", area: "New Delhi", lat: 28.6315, lng: 77.2167 },
  { name: "Okhla", area: "Delhi", lat: 28.5306, lng: 77.2717 },
  { name: "Dwarka", area: "Delhi", lat: 28.5815, lng: 77.0574 },
  { name: "Noida Sector 62", area: "Noida", lat: 28.6271, lng: 77.3649 },
  { name: "Noida Sector 18", area: "Noida", lat: 28.5703, lng: 77.3261 },
  { name: "Indirapuram", area: "Ghaziabad", lat: 28.6411, lng: 77.3712 },
  { name: "Ghaziabad City", area: "Ghaziabad", lat: 28.6692, lng: 77.4538 },
];

export interface AirReading {
  name: string;
  area: string;
  aqi: number;
  pm25: number;
  pm10: number;
  time: string;
}

export const airQualityQuery = queryOptions({
  queryKey: ["ncr-air-quality"],
  staleTime: 10 * 60 * 1000,
  refetchInterval: 10 * 60 * 1000,
  queryFn: async (): Promise<AirReading[] | null> => {
    try {
      const lat = AIR_POINTS.map((p) => p.lat).join(",");
      const lng = AIR_POINTS.map((p) => p.lng).join(",");
      const res = await fetch(
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&current=us_aqi,pm2_5,pm10&timezone=Asia%2FKolkata`,
      );
      if (!res.ok) return null;
      const json = (await res.json()) as { current?: { us_aqi: number; pm2_5: number; pm10: number; time: string } }[];
      const list = Array.isArray(json) ? json : [json];
      return AIR_POINTS.map((p, i) => {
        const c = list[i]?.current;
        return { name: p.name, area: p.area, aqi: Math.round(c?.us_aqi ?? 0), pm25: c?.pm2_5 ?? 0, pm10: c?.pm10 ?? 0, time: c?.time ?? "" };
      });
    } catch {
      return null;
    }
  },
});

export function aqiBand(aqi: number): { label: string; tone: "success" | "warning" | "critical" } {
  if (aqi <= 100) return { label: aqi <= 50 ? "Good" : "Moderate", tone: aqi <= 50 ? "success" : "warning" };
  if (aqi <= 150) return { label: "Unhealthy for sensitive", tone: "warning" };
  if (aqi <= 200) return { label: "Unhealthy", tone: "critical" };
  if (aqi <= 300) return { label: "Very unhealthy", tone: "critical" };
  return { label: "Hazardous", tone: "critical" };
}
