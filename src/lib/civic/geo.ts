/** City / area lookup for the city map filters. Real-world centres (WGS84). */
export interface GeoArea { name: string; lat: number; lng: number; zoom: number; locationIds: string[] }
export interface GeoCity { name: string; lat: number; lng: number; zoom: number; areas: GeoArea[] }

const a = (name: string, lat: number, lng: number, locationIds: string[] = [], zoom = 14): GeoArea => ({ name, lat, lng, zoom, locationIds });

export const CITIES: GeoCity[] = [
  {
    name: "Delhi", lat: 28.65, lng: 77.2, zoom: 11,
    areas: [
      a("Rohini", 28.7495, 77.0565), a("Dwarka", 28.5921, 77.046, ["harbor-front"]), a("Saket", 28.5245, 77.2066),
      a("Karol Bagh", 28.6519, 77.1909), a("Janakpuri", 28.6219, 77.0878), a("Lajpat Nagar", 28.5677, 77.2433, ["lajpat-nagar"]),
      a("Vasant Kunj", 28.5293, 77.1525),
    ],
  },
  {
    name: "New Delhi", lat: 28.6139, lng: 77.209, zoom: 13,
    areas: [a("Chanakyapuri", 28.5961, 77.1874), a("Connaught Place", 28.6315, 77.2167, ["central-market"], 15), a("India Gate area", 28.6129, 77.2295, [], 15)],
  },
  {
    name: "Noida", lat: 28.57, lng: 77.36, zoom: 12,
    areas: [
      a("Sector 15", 28.5838, 77.3116, [], 15), a("Sector 16", 28.5785, 77.3176, [], 15), a("Sector 18", 28.5703, 77.3261, ["sunrise"], 15),
      a("Sector 50", 28.5705, 77.3645, [], 15), a("Sector 62", 28.6271, 77.3649, ["tech-park"], 15), a("Sector 137", 28.5094, 77.4085, [], 15),
    ],
  },
  {
    name: "Ghaziabad", lat: 28.665, lng: 77.41, zoom: 12,
    areas: [
      a("Indirapuram", 28.6411, 77.3712, ["green-valley"]), a("Vaishali", 28.6448, 77.3396, ["civic-center"]), a("Vasundhara", 28.6601, 77.3628),
      a("Raj Nagar", 28.6861, 77.4485), a("Crossings Republik", 28.6337, 77.4446),
    ],
  },
];

export const cityByName = (n: string) => CITIES.find((c) => c.name === n);

/** City of a stored location, from its recorded `area` field (never guessed). */
export const cityOfLocation = (loc: { area: string }) => cityByName(loc.area)?.name;
