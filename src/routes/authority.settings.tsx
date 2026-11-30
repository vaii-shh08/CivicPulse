import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/civic/DashboardShell";
import { inputCls } from "@/components/civic/AuthLayout";
import { ThemeToggle } from "@/components/civic/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { civic, useSession } from "@/lib/civic/store";

export const Route = createFileRoute("/authority/settings")({
  component: Settings,
  head: () => ({ meta: [{ title: "Settings – CivicPulse Authority" }] }),
});

function Settings() {
  const user = useSession()!;
  const [name, setName] = useState(user.name);
  const [dept, setDept] = useState(user.department ?? "");
  const [prefs, setPrefs] = useState({ critical: true, daily: false, autoAssign: true });
  return (
    <div className="max-w-3xl space-y-5">
      <PageHeader title="Settings" subtitle="Your profile, alerts and demo controls." />
      <div className="panel space-y-4 p-6">
        <h2 className="font-bold">Profile</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5"><span className="text-sm font-semibold">Name</span><input value={name} onChange={(e) => setName(e.target.value)} className={inputCls()} /></label>
          <label className="space-y-1.5"><span className="text-sm font-semibold">Department</span><input value={dept} onChange={(e) => setDept(e.target.value)} className={inputCls()} /></label>
        </div>
        <div className="flex justify-end"><Button variant="hero" onClick={() => { civic.updateProfile({ name, department: dept }); toast.success("Settings saved"); }}><Save /> Save</Button></div>
      </div>
      <div className="panel space-y-4 p-6">
        <h2 className="font-bold">Preferences</h2>
        {([["critical", "Instant alerts for critical complaints"], ["daily", "Daily summary email (demo)"], ["autoAssign", "Suggest departments automatically"]] as const).map(([k, l]) => (
          <div key={k} className="flex items-center justify-between"><span className="text-sm">{l}</span><Switch checked={prefs[k]} onCheckedChange={(v) => setPrefs((p) => ({ ...p, [k]: v }))} /></div>
        ))}
        <div className="flex items-center justify-between"><span className="text-sm">Theme</span><ThemeToggle /></div>
      </div>
      <div className="panel flex flex-wrap items-center justify-between gap-3 p-6">
        <div><h2 className="font-bold">Reset demo data</h2><p className="text-sm text-muted-foreground">Restore the sample complaints and notifications.</p></div>
        <Button variant="outline" onClick={() => { civic.resetDemo(); toast.success("Demo data restored"); }}><RotateCcw /> Reset</Button>
      </div>
    </div>
  );
}
