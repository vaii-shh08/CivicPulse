import { describe, expect, it } from "vitest";
import { buildSeedState, DEMO_CITIZEN_ID } from "@/lib/civic/data";
import { createComplaint, nextComplaintId, updateComplaintStatus } from "@/lib/civic/logic";

describe("complaint rules", () => {
  it("numbers new IDs after the highest existing one", () => {
    const s = buildSeedState();
    expect(nextComplaintId(s.complaints, new Date("2026-11-24"))).toBe("CP-2611-1023");
  });
  it("new complaint starts as Submitted and notifies citizen and authority", () => {
    const s = buildSeedState();
    const user = s.users.find((u) => u.id === DEMO_CITIZEN_ID)!;
    const r = createComplaint(s, { title: "Test pothole", category: "Potholes", description: "Big hole", locationId: "riverside", priority: "High" }, user);
    expect(r.complaint.status).toBe("Submitted");
    expect(r.state.notifications.filter((n) => n.complaintId === r.complaint.id).map((n) => n.recipient).sort()).toEqual(["authority", DEMO_CITIZEN_ID].sort());
  });
  it("status change notifies the citizen", () => {
    const s = buildSeedState();
    const c = s.complaints.find((x) => x.status === "Submitted")!;
    const next = updateComplaintStatus(s, c.id, "Resolved", "Officer");
    expect(next.complaints.find((x) => x.id === c.id)!.status).toBe("Resolved");
    expect(next.notifications[0]!.recipient).toBe(c.citizenId);
    expect(next.notifications[0]!.kind).toBe("resolved");
  });
});
