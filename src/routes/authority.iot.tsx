import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Droplets, Lightbulb, Radio, Trash2, Wind, type LucideIcon } from "lucide-react";
import { aqiBand, airQualityQuery } from "@/lib/civic/air";
import { PageHeader } from "@/components/civic/DashboardShell";
import { DemoTag } from "@/components/civic/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/authority/iot")({
  component: IoT,
  loader: ({ context }) => context.queryClient.ensureQueryData(airQualityQuery),
  head: () => ({ meta: [{ title: "IoT Monitoring – CivicPulse Authority" }] }),
});

type Kind = "bin" | "leak" | "air" | "light";
interface Sensor { id: string; kind: Kind; location: string; value: number; updated: number }
const META: Record<Kind, { label: string; icon: LucideIcon; unit: string; max: number }> = {
  bin: { label: "Smart waste bin", icon: Trash2, unit: "% full", max: 100 },
  leak: { label: "Water leak sensor", icon: Droplets, unit: "L/min flow", max: 50 },
  air: { label: "Air quality", icon: Wind, unit: "AQI", max: 300 },
  light: { label: "Streetlight", icon: Lightbulb, unit: "% output", max: 100 },
};
const initial: Sensor[] = [
  ["BIN-204", "bin", "Connaught Place", 87], ["BIN-117", "bin", "Ghaziabad Station", 42], ["BIN-331", "bin", "DU North Campus", 68], ["BIN-089", "bin", "Dwarka Sec 10", 23],
  ["WLS-12", "leak", "Vaishali", 31], ["WLS-07", "leak", "Mayur Vihar", 2], ["WLS-19", "leak", "Indirapuram", 4],
  ["AQM-03", "air", "Industrial Zone", 168], ["AQM-01", "air", "Old Town Square", 74], ["AQM-05", "air", "Tech Park Avenue", 52],
  ["SL-118", "light", "Noida Sec 18", 0], ["SL-042", "light", "ITO Yamuna Bank", 100], ["SL-077", "light", "Dwarka Sec 10", 96],
].map(([id, kind, location, value]) => ({ id: id as string, kind: kind as Kind, location: location as string, value: value as number, updated: Date.now() }));

function status(s: Sensor): { label: string; tone: "success" | "warning" | "critical" } {
  if (s.kind === "bin") return s.value > 80 ? { label: "Needs pickup", tone: "critical" } : s.value > 60 ? { label: "Filling", tone: "warning" } : { label: "Normal", tone: "success" };
  if (s.kind === "leak") return s.value > 15 ? { label: "Leak detected", tone: "critical" } : { label: "No leak", tone: "success" };
  if (s.kind === "air") return s.value > 150 ? { label: "Unhealthy", tone: "critical" } : s.value > 100 ? { label: "Moderate", tone: "warning" } : { label: "Good", tone: "success" };
  return s.value < 10 ? { label: "Offline", tone: "critical" } : s.value < 80 ? { label: "Dimmed", tone: "warning" } : { label: "Operational", tone: "success" };
}
const toneCls = { success: "text-success bg-success/12", warning: "text-warning bg-warning/12", critical: "text-critical bg-critical/12" };

function Gauge({ pct, tone }: { pct: number; tone: keyof typeof toneCls }) {
  const r = 34, c = 2 * Math.PI * r * 0.75;
  return (
    <svg viewBox="0 0 80 80" className="size-24 -rotate-[135deg]">
      <circle cx="40" cy="40" r={r} fill="none" stroke="var(--muted)" strokeWidth="7" strokeDasharray={`${c} 999`} strokeLinecap="round" />
      <circle cx="40" cy="40" r={r} fill="none" stroke={`var(--${tone})`} strokeWidth="7" strokeDasharray={`${(c * Math.min(100, pct)) / 100} 999`} strokeLinecap="round" className="transition-all duration-700" />
    </svg>
  );
}

function LiveAir() {
  const { data } = useSuspenseQuery(airQualityQuery);
  return (
    <section className="mb-8">
      <h2 className="mb-1 flex items-center gap-2 font-bold"><Radio className="size-4 text-success" /> Live air quality · Delhi NCR</h2>
      <p className="mb-3 text-xs text-muted-foreground">Real readings from Open-Meteo, refreshed every 10 minutes.{data?.[0]?.time ? ` Last update ${data[0].time.replace("T", " ")} IST.` : ""}</p>
      {!data ? (
        <div className="panel p-4 text-sm text-muted-foreground">Live air quality is unavailable right now. Try again in a few minutes.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {data.map((r) => {
            const b = aqiBand(r.aqi);
            return (
              <div key={r.name} className="panel panel-hover p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0"><p className="truncate text-sm font-semibold">{r.name}</p><p className="text-xs text-muted-foreground">{r.area}</p></div>
                  <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[0.68rem] font-bold", toneCls[b.tone])}>{b.label}</span>
                </div>
                <div className="relative mt-2 flex items-center justify-center">
                  <Gauge pct={(r.aqi / 300) * 100} tone={b.tone} />
                  <div className="absolute text-center"><p className="font-mono text-xl font-semibold">{r.aqi}</p><p className="text-[0.62rem] text-muted-foreground">US AQI</p></div>
                </div>
                <p className="mt-1 text-center text-[0.68rem] text-muted-foreground">PM2.5 {r.pm25.toFixed(0)} · PM10 {r.pm10.toFixed(0)} µg/m³</p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function IoT() {
  const [sensors, setSensors] = useState(initial);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => {
      setSensors((list) => list.map((s) => {
        if (Math.random() > 0.5) return s;
        const m = META[s.kind];
        const drift = s.kind === "bin" ? Math.random() * 3 : (Math.random() - 0.5) * m.max * 0.04;
        let v = s.kind === "light" && s.value === 0 ? 0 : Math.max(0, Math.min(m.max, s.value + drift));
        if (s.kind === "bin" && v >= 99) v = 5;
        return { ...s, value: Math.round(v), updated: Date.now() };
      }));
      setTick((x) => x + 1);
    }, 3000);
    return () => clearInterval(t);
  }, []);
  const alerts = sensors.filter((s) => status(s).tone === "critical").length;

  return (
    <div>
      <PageHeader title="IoT Monitoring" subtitle="Smart infrastructure sensors across the city. Readings refresh every 3 seconds."
        eyebrow={<DemoTag>Live air quality is real · other sensors are simulated</DemoTag>}
        actions={<span className="rounded-full border border-critical/30 bg-critical/10 px-3 py-1 text-sm font-semibold text-critical">{alerts} active alerts</span>} />
      <LiveAir />
      {(Object.keys(META) as Kind[]).map((k) => {
        const m = META[k];
        return (
          <section key={k} className="mb-8">
            <h2 className="mb-3 flex items-center gap-2 font-bold"><m.icon className="size-4 text-primary" /> {m.label}s</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {sensors.filter((s) => s.kind === k).map((s) => {
                const st = status(s);
                return (
                  <div key={s.id} className="panel panel-hover p-4">
                    <div className="flex items-start justify-between">
                      <div><p className="font-mono text-xs font-semibold text-primary">{s.id}</p><p className="text-sm font-semibold">{s.location}</p></div>
                      <span className={cn("rounded-full px-2 py-0.5 text-[0.68rem] font-bold", toneCls[st.tone])}>{st.label}</span>
                    </div>
                    <div className="relative mt-2 flex items-center justify-center">
                      <Gauge pct={(s.value / m.max) * 100} tone={st.tone} />
                      <div className="absolute text-center"><p className="font-mono text-xl font-semibold">{s.value}</p><p className="text-[0.62rem] text-muted-foreground">{m.unit}</p></div>
                    </div>
                    <p className="mt-1 text-center text-[0.68rem] text-muted-foreground" key={tick}>Updated {Math.max(0, Math.round((Date.now() - s.updated) / 1000))}s ago</p>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
