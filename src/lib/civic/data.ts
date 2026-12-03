import type {
  Category,
  CityLocation,
  CivicNotification,
  CivicState,
  Complaint,
  DemoUser,
  Department,
  Priority,
  Status,
  TimelineEntry,
} from "./types";
import { STATUSES } from "./types";

export const LOCATIONS: CityLocation[] = [
  { id: "central-market", name: "Connaught Place", area: "New Delhi", lat: 28.6315, lng: 77.2167 },
  { id: "old-town", name: "Chandni Chowk", area: "Delhi", lat: 28.6506, lng: 77.2303 },
  { id: "riverside", name: "ITO · Yamuna Bank", area: "Delhi", lat: 28.6289, lng: 77.2507 },
  { id: "university", name: "DU North Campus", area: "Delhi", lat: 28.6881, lng: 77.2102 },
  { id: "harbor-front", name: "Dwarka Sector 10", area: "Delhi", lat: 28.5815, lng: 77.0574 },
  { id: "industrial", name: "Okhla Industrial Area", area: "Delhi", lat: 28.5306, lng: 77.2717 },
  { id: "lajpat-nagar", name: "Lajpat Nagar", area: "Delhi", lat: 28.5677, lng: 77.2433 },
  { id: "lakeview", name: "Mayur Vihar Phase 1", area: "Delhi", lat: 28.6045, lng: 77.2937 },
  { id: "sunrise", name: "Noida Sector 18", area: "Noida", lat: 28.5703, lng: 77.3261 },
  { id: "tech-park", name: "Noida Sector 62", area: "Noida", lat: 28.6271, lng: 77.3649 },
  { id: "noida-city-centre", name: "Noida City Centre", area: "Noida", lat: 28.5747, lng: 77.3560 },
  { id: "civic-center", name: "Vaishali", area: "Ghaziabad", lat: 28.6448, lng: 77.3396 },
  { id: "green-valley", name: "Indirapuram", area: "Ghaziabad", lat: 28.6411, lng: 77.3712 },
  { id: "station-road", name: "Ghaziabad Railway Station", area: "Ghaziabad", lat: 28.6496, lng: 77.4308 },
  { id: "raj-nagar-ext", name: "Raj Nagar Extension", area: "Ghaziabad", lat: 28.6934, lng: 77.4283 },
];

/** Centre of the Delhi NCR view (Delhi, Noida, Ghaziabad). */
export const NCR_CENTER = { lat: 28.62, lng: 77.27 };

/** Great-circle distance in kilometres. */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const locationById = (id: string) => LOCATIONS.find((l) => l.id === id) ?? LOCATIONS[0]!;

export const CATEGORY_DEPARTMENT: Record<Category, Department> = {
  Garbage: "Sanitation",
  Potholes: "Roads & Infrastructure",
  "Water Leakage": "Water Supply",
  "Streetlight Failure": "Electrical",
  Drainage: "Drainage & Sewerage",
  "Public Safety": "Public Safety",
  Other: "General Administration",
};

export const DEMO_CITIZEN_ID = "u-citizen-demo";
export const DEMO_AUTHORITY_ID = "u-authority-demo";

export const DEMO_ACCOUNTS = {
  citizen: { email: "citizen@civicpulse.demo", password: "citizen123" },
  authority: { email: "authority@civicpulse.demo", password: "authority123" },
} as const;

const users: DemoUser[] = [
  {
    id: DEMO_CITIZEN_ID,
    name: "Aarav Sharma",
    email: DEMO_ACCOUNTS.citizen.email,
    password: DEMO_ACCOUNTS.citizen.password,
    role: "citizen",
    phone: "+91 98765 43210",
    ward: "New Delhi",
    createdAt: "2026-05-02T09:00:00.000Z",
  },
  {
    id: DEMO_AUTHORITY_ID,
    name: "Meera Iyer",
    email: DEMO_ACCOUNTS.authority.email,
    password: DEMO_ACCOUNTS.authority.password,
    role: "authority",
    department: "Municipal Command Center",
    createdAt: "2026-01-10T09:00:00.000Z",
  },
];

const others = ["Priya Nair", "Rohan Gupta", "Fatima Khan", "Daniel Joseph", "Sneha Patil", "Vikram Rao"];

type Seed = [
  title: string,
  category: Category,
  description: string,
  locationId: string,
  priority: Priority,
  status: Status,
  createdAt: string,
  mine: boolean,
];

const seeds: Seed[] = [
  ["Overflowing garbage bins near market gate", "Garbage", "Bins at the east gate of Connaught Place Inner Circle have been overflowing for three days. Strong smell and stray animals around the area.", "central-market", "High", "In Progress", "2026-11-20T08:30:00.000Z", true],
  ["Deep pothole on Ghaziabad station road junction", "Potholes", "A large pothole has formed right at the signal junction. Two-wheelers are swerving dangerously, especially at night.", "station-road", "Critical", "Assigned", "2026-11-18T17:10:00.000Z", true],
  ["Streetlights not working on the ITO Yamuna walkway", "Streetlight Failure", "About six streetlights along the Yamuna bank walking path are off. The stretch is completely dark after 7 PM.", "riverside", "Medium", "Resolved", "2026-11-02T19:45:00.000Z", true],
  ["Water pipeline leaking for two days", "Water Leakage", "Clean water is gushing from a broken pipeline near the Vaishali metro bus stop and flooding the footpath.", "civic-center", "High", "Under Review", "2026-11-22T06:20:00.000Z", true],
  ["Blocked storm drain causing waterlogging", "Drainage", "The storm drain outside Chandni Chowk is clogged with plastic waste. Rain water collects knee-deep.", "old-town", "High", "Submitted", "2026-11-23T11:05:00.000Z", true],
  ["Broken footpath tiles near school", "Other", "Several footpath tiles are loose and broken outside the primary school; children trip often.", "lakeview", "Low", "Resolved", "2026-10-14T10:00:00.000Z", true],
  ["Illegal dumping at Dwarka Sector 10", "Garbage", "Construction debris and household waste dumped along the Sector 10 market walkway overnight.", "harbor-front", "Medium", "In Progress", "2026-11-15T07:40:00.000Z", false],
  ["Exposed electrical wires on pole", "Public Safety", "Live wires are hanging low from a streetlight pole near the bus shelter. Very dangerous for pedestrians.", "tech-park", "Critical", "In Progress", "2026-11-21T13:15:00.000Z", false],
  ["Sewage overflow on main lane", "Drainage", "Sewage is overflowing from a manhole into the main lane of Indirapuram; foul smell across the block.", "green-valley", "Critical", "Under Review", "2026-11-23T09:00:00.000Z", false],
  ["Multiple potholes on DU North Campus", "Potholes", "Stretch near the Arts Faculty gate has a series of potholes after last week's rain.", "university", "High", "Submitted", "2026-11-24T05:30:00.000Z", false],
  ["Streetlight flickering at Noida Sector 18", "Streetlight Failure", "Light pole #SL-118 keeps flickering all night.", "sunrise", "Low", "Assigned", "2026-11-12T20:10:00.000Z", false],
  ["Low water pressure in Mayur Vihar", "Water Leakage", "Hidden leakage suspected; whole colony getting very low pressure in the mornings.", "lakeview", "Medium", "Resolved", "2026-09-28T06:00:00.000Z", false],
  ["Garbage not collected for a week", "Garbage", "Door-to-door collection has not happened in Noida Sector 18 lane 3 for a week.", "sunrise", "High", "Resolved", "2026-10-05T08:00:00.000Z", false],
  ["Chemical smell near Okhla Industrial Area drain", "Public Safety", "Strong chemical odour from the open drain behind the factories.", "industrial", "High", "Assigned", "2026-11-10T15:00:00.000Z", false],
  ["Road cave-in near Noida Sector 62", "Potholes", "A section of the service road has sunk about a foot.", "tech-park", "Critical", "Resolved", "2026-08-19T12:00:00.000Z", false],
  ["Clogged drain after rain", "Drainage", "Drains near ITO overflow after even light rain.", "riverside", "Medium", "Resolved", "2026-07-22T09:30:00.000Z", false],
  ["Broken bench in Vaishali Sector 4 park", "Other", "Bench near the fountain is broken with nails sticking out.", "civic-center", "Low", "Resolved", "2026-06-30T16:00:00.000Z", false],
  ["Streetlights off on Dwarka Sector 10 main road", "Streetlight Failure", "Entire Dwarka Sector 10 main road stretch dark for two nights.", "harbor-front", "High", "Resolved", "2026-09-09T19:00:00.000Z", false],
  ["Water main burst near Ghaziabad Railway Station", "Water Leakage", "Major burst flooding the underpass.", "station-road", "Critical", "Resolved", "2026-08-03T05:00:00.000Z", false],
  ["Stray cattle blocking traffic", "Public Safety", "Herd of cattle sitting in the middle of the market road during peak hours.", "central-market", "Medium", "Resolved", "2026-10-21T18:00:00.000Z", false],
  ["Overflowing community bin", "Garbage", "Community bin at DU North Campus overflowing every weekend.", "university", "Medium", "Resolved", "2026-07-11T10:00:00.000Z", false],
  ["Open manhole on Chandni Chowk lane", "Drainage", "Manhole cover missing near the temple lane.", "old-town", "Critical", "Resolved", "2026-06-14T08:00:00.000Z", false],
];

const addHours = (iso: string, h: number) => new Date(new Date(iso).getTime() + h * 3600_000).toISOString();

function buildTimeline(createdAt: string, status: Status, dept: Department): TimelineEntry[] {
  const reached = STATUSES.indexOf(status);
  const notes: Record<Status, string> = {
    Submitted: "Complaint received by CivicPulse.",
    "Under Review": "Verified by the municipal command center.",
    Assigned: `Assigned to ${dept} department.`,
    "In Progress": "Field team dispatched to the location.",
    Resolved: "Issue resolved and verified on site.",
  };
  return STATUSES.slice(0, reached + 1).map((s, i) => ({
    status: s,
    at: addHours(createdAt, [0, 5, 14, 30, 62][i]!),
    note: notes[s],
    by: i === 0 ? "Citizen" : "Municipal Authority",
  }));
}

export function buildSeedState(): CivicState {
  const complaints: Complaint[] = seeds.map((s, i) => {
    const [title, category, description, locationId, priority, status, createdAt, mine] = s;
    const dept = CATEGORY_DEPARTMENT[category];
    const timeline = buildTimeline(createdAt, status, dept);
    const reachedAssigned = STATUSES.indexOf(status) >= 2;
    return {
      id: `CP-${createdAt.slice(2, 4)}${createdAt.slice(5, 7)}-${String(1001 + i)}`,
      title,
      category,
      description,
      locationId,
      priority,
      status,
      createdAt,
      updatedAt: timeline[timeline.length - 1]!.at,
      citizenId: mine ? DEMO_CITIZEN_ID : `u-other-${i % others.length}`,
      citizenName: mine ? "Aarav Sharma" : others[i % others.length]!,
      department: reachedAssigned ? dept : undefined,
      notes:
        status === "Resolved"
          ? [{ id: `n-${i}`, text: "Work completed and site inspected by ward engineer.", at: timeline[timeline.length - 1]!.at, by: "Meera Iyer" }]
          : [],
      timeline,
    };
  });

  const mineSorted = complaints.filter((c) => c.citizenId === DEMO_CITIZEN_ID);
  const notifications: CivicNotification[] = [
    { id: "nt-1", recipient: DEMO_CITIZEN_ID, kind: "progress", title: "Work in progress", message: `Field team dispatched for ${mineSorted[0]!.id}.`, complaintId: mineSorted[0]!.id, read: false, createdAt: mineSorted[0]!.updatedAt },
    { id: "nt-2", recipient: DEMO_CITIZEN_ID, kind: "assigned", title: "Complaint assigned", message: `${mineSorted[1]!.id} has been assigned to the Roads & Infrastructure department.`, complaintId: mineSorted[1]!.id, read: false, createdAt: mineSorted[1]!.updatedAt },
    { id: "nt-3", recipient: DEMO_CITIZEN_ID, kind: "review", title: "Under review", message: `Your complaint ${mineSorted[3]!.id} is now under review.`, complaintId: mineSorted[3]!.id, read: true, createdAt: mineSorted[3]!.updatedAt },
    { id: "nt-4", recipient: DEMO_CITIZEN_ID, kind: "resolved", title: "Complaint resolved", message: `Your complaint ${mineSorted[2]!.id} has been resolved.`, complaintId: mineSorted[2]!.id, read: true, createdAt: mineSorted[2]!.updatedAt },
    { id: "nt-5", recipient: "authority", kind: "new", title: "New complaint", message: `New Potholes report at DU North Campus (${complaints[9]!.id}).`, complaintId: complaints[9]!.id, read: false, createdAt: complaints[9]!.createdAt },
    { id: "nt-6", recipient: "authority", kind: "new", title: "Critical report", message: `Sewage overflow reported at Indirapuram (${complaints[8]!.id}).`, complaintId: complaints[8]!.id, read: false, createdAt: complaints[8]!.createdAt },
  ];

  return {
    version: 1,
    users,
    sessionUserId: null,
    complaints: complaints.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    notifications,
  };
}
