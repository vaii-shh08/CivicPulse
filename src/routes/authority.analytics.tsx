import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/civic/DashboardShell";
import { DemoTag } from "@/components/civic/meta";
import { CATEGORY_DEPARTMENT } from "@/lib/civic/data";
import { useCivic } from "@/lib/civic/store";
import { CATEGORIES, DEPARTMENTS, PRIORITIES } from "@/lib/civic/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/authority/analytics")({
  component: Analytics,
  head: () => ({ meta: [{ title: "Analytics – CivicPulse Authority" }] }),
});

const COLORS = ["var(--cyan)", "var(--neon)", "var(--violet)", "var(--success)", "var(--warning)", "var(--high)", "var(--critical)"];
const tip = { contentStyle: { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--foreground)", fontSize: 12 }, itemStyle: { color: "var(--foreground)" }, cursor: { fill: "color-mix(in oklab, var(--cyan) 8%, transparent)" } };
const axis = { stroke: "var(--muted-foreground)", fontSize: 11, tickLine: false, axisLine: false };

function Card({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return <div className={cn("panel p-5", className)}><p className="mb-4 font-bold">{title}</p><div className="h-72">{children}</div></div>;
}

function Analytics() {
  const all = useCivic((s) => s.complaints);
  const [range, setRange] = useState<3 | 6>(6);
  const data = useMemo(() => {
    const now = new Date("2026-11-30");
    const months = Array.from({ length: range }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (range - 1 - i), 1);
      return { key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, label: d.toLocaleString("en", { month: "short" }) };
    });
    const inRange = all.filter((c) => months.some((m) => c.createdAt.startsWith(m.key)));
    return {
      trend: months.map((m) => {
        const l = all.filter((c) => c.createdAt.startsWith(m.key));
        return { month: m.label, Reported: l.length, Resolved: l.filter((c) => c.status === "Resolved").length };
      }),
      cats: CATEGORIES.map((c) => ({ name: c, value: inRange.filter((x) => x.category === c).length })).filter((x) => x.value),
      pri: PRIORITIES.map((p) => ({ name: p, value: inRange.filter((x) => x.priority === p).length })),
      res: [{ name: "Resolved", value: inRange.filter((c) => c.status === "Resolved").length }, { name: "Unresolved", value: inRange.filter((c) => c.status !== "Resolved").length }],
      dept: DEPARTMENTS.map((d) => {
        const l = inRange.filter((c) => (c.department ?? CATEGORY_DEPARTMENT[c.category]) === d);
        return { name: d.split(" ")[0], Resolved: l.filter((c) => c.status === "Resolved").length, Open: l.filter((c) => c.status !== "Resolved").length };
      }),
    };
  }, [all, range]);

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Complaint trends and department performance." eyebrow={<DemoTag>Demo data</DemoTag>}
        actions={<div className="flex rounded-xl border border-border bg-card/50 p-1">{([3, 6] as const).map((r) => <button key={r} type="button" onClick={() => setRange(r)} className={cn("rounded-lg px-3 py-1.5 text-sm font-semibold", range === r ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>Last {r} months</button>)}</div>} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Monthly complaint trends" className="lg:col-span-2">
          <ResponsiveContainer><AreaChart data={data.trend}>
            <defs>{["cyan", "success"].map((c) => <linearGradient key={c} id={`g-${c}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={`var(--${c})`} stopOpacity={0.4} /><stop offset="1" stopColor={`var(--${c})`} stopOpacity={0} /></linearGradient>)}</defs>
            <CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="month" {...axis} /><YAxis allowDecimals={false} {...axis} /><Tooltip {...tip} /><Legend />
            <Area type="monotone" dataKey="Reported" stroke="var(--cyan)" strokeWidth={2.5} fill="url(#g-cyan)" />
            <Area type="monotone" dataKey="Resolved" stroke="var(--success)" strokeWidth={2.5} fill="url(#g-success)" />
          </AreaChart></ResponsiveContainer>
        </Card>
        <Card title="Distribution by category">
          <ResponsiveContainer><PieChart><Tooltip {...tip} /><Legend wrapperStyle={{ fontSize: 11 }} />
            <Pie data={data.cats} dataKey="value" nameKey="name" innerRadius="50%" outerRadius="80%" paddingAngle={3} stroke="none">{data.cats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie>
          </PieChart></ResponsiveContainer>
        </Card>
        <Card title="Resolved vs unresolved">
          <ResponsiveContainer><PieChart><Tooltip {...tip} /><Legend />
            <Pie data={data.res} dataKey="value" nameKey="name" innerRadius="60%" outerRadius="82%" startAngle={90} endAngle={-270} stroke="none"><Cell fill="var(--success)" /><Cell fill="var(--warning)" /></Pie>
          </PieChart></ResponsiveContainer>
        </Card>
        <Card title="Priority distribution">
          <ResponsiveContainer><BarChart data={data.pri}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="name" {...axis} /><YAxis allowDecimals={false} {...axis} /><Tooltip {...tip} />
            <Bar dataKey="value" name="Complaints" radius={[8, 8, 0, 0]}>{data.pri.map((p) => <Cell key={p.name} fill={{ Low: "var(--cyan)", Medium: "var(--neon)", High: "var(--high)", Critical: "var(--critical)" }[p.name]} />)}</Bar>
          </BarChart></ResponsiveContainer>
        </Card>
        <Card title="Department-wise performance">
          <ResponsiveContainer><BarChart data={data.dept}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="name" {...axis} /><YAxis allowDecimals={false} {...axis} /><Tooltip {...tip} /><Legend />
            <Bar dataKey="Resolved" stackId="a" fill="var(--success)" /><Bar dataKey="Open" stackId="a" fill="var(--violet)" radius={[8, 8, 0, 0]} />
          </BarChart></ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}
