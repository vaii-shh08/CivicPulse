import { useMemo, useState } from "react";
import { Layers, RotateCcw, X } from "lucide-react";
import { locationById } from "@/lib/civic/data";
import { CITIES, cityByName, cityOfLocation } from "@/lib/civic/geo";
import { LiveMap, type MapMarker } from "./LiveMap";
import { CATEGORIES, STATUSES, type Category, type Complaint, type Status } from "@/lib/civic/types";
import { openComplaint } from "@/lib/civic/ui-store";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORY_ICON, PriorityBadge, StatusBadge, formatDate } from "./meta";
import { cn } from "@/lib/utils";

type MarkerTone = "critical" | "high" | "medium" | "resolved";
const toneOf = (c: Complaint): MarkerTone =>
  c.status === "Resolved" ? "resolved" : c.priority === "Critical" ? "critical" : c.priority === "High" ? "high" : "medium";

const TONE: Record<MarkerTone, { bg: string; ring: string; label: string }> = {
  critical: { bg: "bg-critical", ring: "bg-critical/40", label: "Critical" },
  high: { bg: "bg-high", ring: "bg-high/40", label: "High priority" },
  medium: { bg: "bg-neon", ring: "bg-neon/40", label: "Medium / Low" },
  resolved: { bg: "bg-success", ring: "bg-success/40", label: "Resolved" },
};

export function CityMap({
  complaints,
  height = "h-[560px]",
  showFilters = true,
}: {
  complaints: Complaint[];
  height?: string;
  showFilters?: boolean;
}) {
  const [category, setCategory] = useState<Category | "all">("all");
  const [status, setStatus] = useState<Status | "all">("all");
  const [selected, setSelected] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [city, setCity] = useState<string>("all");
  const [area, setArea] = useState<string>("all");
  const cityObj = city === "all" ? undefined : cityByName(city);
  const areaObj = cityObj?.areas.find((x) => x.name === area);
  const focus = areaObj ?? cityObj ?? null;

  const visible = useMemo(
    () =>
      complaints.filter((c) => {
        if (category !== "all" && c.category !== category) return false;
        if (status !== "all" && c.status !== status) return false;
        if (cityObj && cityOfLocation(locationById(c.locationId)) !== cityObj.name) return false;
        if (areaObj && !areaObj.locationIds.includes(c.locationId)) return false;
        return true;
      }),
    [complaints, category, status, cityObj, areaObj],
  );

  // Spread multiple complaints at the same location in a small circle
  const placed = useMemo(() => {
    const byLoc = new Map<string, Complaint[]>();
    visible.forEach((c) => byLoc.set(c.locationId, [...(byLoc.get(c.locationId) ?? []), c]));
    return visible.map((c) => {
      const group = byLoc.get(c.locationId) ?? [c];
      const idx = group.indexOf(c);
      const loc = locationById(c.locationId);
      const angle = (idx / group.length) * Math.PI * 2;
      const r = group.length > 1 ? 0.0035 : 0;
      return { c, lat: loc.lat + Math.sin(angle) * r, lng: loc.lng + Math.cos(angle) * r };
    });
  }, [visible]);

  const markers = useMemo<MapMarker[]>(
    () =>
      placed.map(({ c, lat, lng }) => {
        const tone = toneOf(c);
        const t = TONE[tone];
        const pulse = tone === "critical" ? `<span class="absolute inset-0 rounded-full animate-pulse-ring ${t.ring}"></span>` : "";
        const ring = c.id === selected ? " scale-125 ring-4 ring-primary/40" : "";
        return {
          id: c.id,
          lat,
          lng,
          label: `${c.id}: ${c.title}`,
          html: `<span class="relative block">${pulse}<span class="relative grid size-6 place-items-center rounded-full border-2 border-background shadow-lg transition-transform hover:scale-125 ${t.bg}${ring}"><span class="size-1.5 rounded-full bg-background"></span></span></span>`,
        };
      }),
    [placed, selected],
  );

  const sel = placed.find((p) => p.c.id === selected);
  const counts = useMemo(() => {
    const m: Record<MarkerTone, number> = { critical: 0, high: 0, medium: 0, resolved: 0 };
    visible.forEach((c) => (m[toneOf(c)] += 1));
    return m;
  }, [visible]);

  return (
    <div className="space-y-4">
      {showFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <Select value={category} onValueChange={(v) => setCategory(v as Category | "all")}>
            <SelectTrigger className="h-10 w-48 rounded-xl bg-card/60">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={(v) => setStatus(v as Status | "all")}>
            <SelectTrigger className="h-10 w-44 rounded-xl bg-card/60">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={city} onValueChange={(v) => { setCity(v); setArea("all"); setSelected(null); }}>
            <SelectTrigger aria-label="City" className="h-10 w-40 rounded-xl bg-card/60">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All cities</SelectItem>
              {CITIES.map((c) => (
                <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={area} onValueChange={(v) => { setArea(v); setSelected(null); }} disabled={!cityObj}>
            <SelectTrigger aria-label="Area" className="h-10 w-48 rounded-xl bg-card/60">
              <SelectValue placeholder="All areas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All areas</SelectItem>
              {cityObj?.areas.map((x) => (
                <SelectItem key={x.name} value={x.name}>{x.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="ml-auto text-sm text-muted-foreground">
            <span className="font-mono font-semibold text-foreground">{visible.length}</span> issues on map
          </span>
        </div>
      )}

      <div className={cn("panel relative overflow-hidden", height)}>
        <LiveMap markers={markers} onMarkerClick={setSelected} onMapClick={() => setSelected(null)} resetKey={resetKey} focus={focus} />

        {visible.length === 0 && (
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex justify-center">
            <p className="glass rounded-xl px-4 py-2 text-sm font-semibold">No issues reported in this area yet.</p>
          </div>
        )}

        {/* popup */}
        {sel && (
          <div className="absolute bottom-4 left-4 right-4 z-20 sm:left-auto sm:w-80 animate-fade-up">
            <div className="glass rounded-2xl p-4 shadow-[var(--shadow-card)]">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {(() => {
                    const Icon = CATEGORY_ICON[sel.c.category];
                    return (
                      <span className="grid size-9 place-items-center rounded-xl bg-primary/12 text-primary">
                        <Icon className="size-4" />
                      </span>
                    );
                  })()}
                  <div>
                    <p className="font-mono text-xs font-semibold text-primary">{sel.c.id}</p>
                    <p className="text-xs text-muted-foreground">{sel.c.category}</p>
                  </div>
                </div>
                <button type="button" aria-label="Close" onClick={() => setSelected(null)} className="rounded-md p-1 text-muted-foreground hover:bg-accent">
                  <X className="size-4" />
                </button>
              </div>
              <p className="mt-3 text-sm font-bold leading-snug">{sel.c.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {locationById(sel.c.locationId).name}, {locationById(sel.c.locationId).area} · {formatDate(sel.c.createdAt)}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <StatusBadge status={sel.c.status} />
                <PriorityBadge priority={sel.c.priority} />
              </div>
              <button
                type="button"
                onClick={() => openComplaint(sel.c.id)}
                className="mt-3 w-full rounded-xl bg-primary/12 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary/20"
              >
                View full details
              </button>
            </div>
          </div>
        )}

        {/* controls */}
        <button
          type="button"
          aria-label="Reset view"
          onClick={() => { setCity("all"); setArea("all"); setResetKey((k) => k + 1); }}
          className="absolute bottom-8 right-3 z-20 grid size-9 place-items-center rounded-xl glass hover:border-primary/40"
        >
          <RotateCcw className="size-4" />
        </button>

        {/* legend */}
        <div className="absolute left-4 top-4 z-20 rounded-2xl glass p-3">
          <p className="mb-2 flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-wider text-muted-foreground">
            <Layers className="size-3.5" /> Legend
          </p>
          <div className="space-y-1.5">
            {(Object.keys(TONE) as MarkerTone[]).map((k) => (
              <div key={k} className="flex items-center gap-2 text-xs">
                <span className={cn("size-2.5 rounded-full", TONE[k].bg)} />
                <span className="flex-1">{TONE[k].label}</span>
                <span className="font-mono text-muted-foreground">{counts[k]}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[0.6rem] text-muted-foreground">Delhi NCR · OpenStreetMap data</p>
        </div>
      </div>
    </div>
  );
}
