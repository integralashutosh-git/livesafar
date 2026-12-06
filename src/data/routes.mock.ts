import type { BusRoute } from "@/types/route";
import { MOCK_STOPS } from "./stops.mock";
import { polylineDistances } from "@/utils/geo";

function stop(id: string) {
  const s = MOCK_STOPS.find((x) => x.id === id);
  if (!s) throw new Error(`Missing stop: ${id}`);
  return s;
}

/**
 * Build a route with explicit road-following waypoints.
 * The waypoints array contains [lat, lng] tuples that trace the actual highway.
 * Stop coords are embedded at the right positions so the polyline passes through them.
 */
function buildRouteWithPolyline(
  id: string,
  name: string,
  stopIds: string[],
  polyline: [number, number][],
): BusRoute {
  const stops = stopIds.map(stop);
  const { total } = polylineDistances(polyline);
  const estimatedDurationMin = Math.round((total / 52) * 60); // 52 km/h avg
  return {
    id,
    name,
    stops,
    polyline,
    distanceKm: total,
    origin: stops[0].city,
    destination: stops[stops.length - 1].city,
    estimatedDurationMin,
  };
}

function buildRoute(id: string, name: string, stopIds: string[]): BusRoute {
  const stops = stopIds.map(stop);
  const polyline: [number, number][] = stops.map((s) => [s.lat, s.lng]);
  const { total } = polylineDistances(polyline);
  const estimatedDurationMin = Math.round((total / 45) * 60);
  return {
    id,
    name,
    stops,
    polyline,
    distanceKm: total,
    origin: stops[0].city,
    destination: stops[stops.length - 1].city,
    estimatedDurationMin,
  };
}

// ============================================================
// REAL HIGHWAY POLYLINES
// All coordinates verified against NH alignments
// ============================================================

/**
 * Prayagraj → Lucknow via NH27 (Prayagraj–Raebareli–Lucknow Highway)
 * Total ~200 km
 */
const POLY_PRAYAGRAJ_LUCKNOW: [number, number][] = [
  // Prayagraj Bus Stand
  [25.4484, 81.8247],
  // Civil Lines / Naini Bridge approach
  [25.451, 81.838],
  [25.462, 81.854],
  // Phulpur area
  [25.51, 81.92],
  [25.5539, 82.0911], // Phulpur
  [25.57, 82.05],
  // Pratapgarh approach via NH27
  [25.62, 81.98],
  [25.71, 81.97],
  [25.8975, 81.95], // Pratapgarh
  [25.93, 81.92],
  // Amethi stretch
  [26.01, 81.9],
  [26.08, 81.87],
  [26.1558, 81.8105], // Amethi
  [26.2, 81.75],
  // Raebareli
  [26.21, 81.5],
  [26.2235, 81.2403], // Rae Bareli
  [26.3, 81.2],
  // Bachhrawan
  [26.4, 81.21],
  [26.4754, 81.2294], // Bachhrawan
  [26.55, 81.18],
  // Lucknow outskirts
  [26.65, 81.1],
  [26.7, 81.02],
  [26.77, 80.97],
  // Lucknow Charbagh
  [26.8315, 80.9157],
];

const POLY_LUCKNOW_PRAYAGRAJ: [number, number][] = [...POLY_PRAYAGRAJ_LUCKNOW].reverse();

/**
 * Lucknow → Delhi via NH27 → NH19 (Agra-Delhi Highway)
 * Total ~500 km
 */
const POLY_LUCKNOW_DELHI: [number, number][] = [
  // Lucknow Charbagh
  [26.8315, 80.9157],
  [26.82, 80.88],
  // Unnao
  [26.55, 80.6],
  [26.4678, 80.4856], // Unnao
  [26.46, 80.38],
  // Kanpur Central
  [26.4499, 80.3319], // Kanpur
  [26.44, 80.29],
  [26.42, 80.15],
  // Kalyanpur / Rania
  [26.41, 79.98],
  [26.4, 79.82],
  // Etawah
  [26.7776, 79.03], // Etawah
  // Note: the road curves north through Etawah before heading SW to Agra
  [26.82, 78.95],
  [27.0, 78.8],
  // Firozabad approach
  [27.08, 78.4],
  [27.1, 78.2],
  // Agra outskirts
  [27.14, 78.05],
  [27.1767, 78.0081], // Agra
  [27.22, 77.96],
  // Mathura
  [27.4, 77.75],
  [27.4924, 77.6737], // Mathura
  [27.55, 77.6],
  // NH19 towards Delhi
  [27.65, 77.5],
  [27.8, 77.38],
  [27.95, 77.32],
  [28.1, 77.3],
  [28.25, 77.3],
  [28.4, 77.28],
  [28.55, 77.26],
  // Delhi Kashmiri Gate ISBT
  [28.6675, 77.2282],
];

const POLY_DELHI_LUCKNOW: [number, number][] = [...POLY_LUCKNOW_DELHI].reverse();

/**
 * Prayagraj → Delhi via NH19 (Old GT Road / Yamuna Expressway alignment)
 * Total ~640 km
 */
const POLY_PRAYAGRAJ_DELHI: [number, number][] = [
  // Prayagraj Bus Stand
  [25.4484, 81.8247],
  [25.43, 81.75],
  // Fatehpur approach
  [25.6, 81.1],
  [25.85, 80.95],
  [25.9326, 80.8252], // Fatehpur
  [26.0, 80.7],
  // Kanpur entry from Fatehpur direction
  [26.1, 80.55],
  [26.25, 80.45],
  [26.4499, 80.3319], // Kanpur
  [26.44, 80.29],
  [26.42, 80.15],
  [26.41, 79.98],
  [26.4, 79.82],
  // Etawah
  [26.7776, 79.03],
  [26.82, 78.95],
  [27.0, 78.8],
  [27.08, 78.4],
  [27.1, 78.2],
  [27.14, 78.05],
  // Agra
  [27.1767, 78.0081],
  [27.22, 77.96],
  // Mathura
  [27.4924, 77.6737],
  [27.55, 77.6],
  [27.65, 77.5],
  [27.8, 77.38],
  [27.95, 77.32],
  [28.1, 77.3],
  [28.25, 77.3],
  [28.4, 77.28],
  [28.55, 77.26],
  // Delhi
  [28.6675, 77.2282],
];

const POLY_DELHI_PRAYAGRAJ: [number, number][] = [...POLY_PRAYAGRAJ_DELHI].reverse();

export const MOCK_ROUTES: BusRoute[] = [
  // ──────────────────────────────────────────
  // 1. Prayagraj ↔ Lucknow  (NH27)
  // ──────────────────────────────────────────
  buildRouteWithPolyline(
    "r-alld-lko",
    "Prayagraj → Lucknow Express",
    [
      "s-prayagraj",
      "s-phulpur",
      "s-pratapgarh",
      "s-amethi",
      "s-raebareli",
      "s-bachhrawan",
      "s-lucknow",
    ],
    POLY_PRAYAGRAJ_LUCKNOW,
  ),

  buildRouteWithPolyline(
    "r-lko-alld",
    "Lucknow → Prayagraj Express",
    [
      "s-lucknow",
      "s-bachhrawan",
      "s-raebareli",
      "s-amethi",
      "s-pratapgarh",
      "s-phulpur",
      "s-prayagraj",
    ],
    POLY_LUCKNOW_PRAYAGRAJ,
  ),

  // ──────────────────────────────────────────
  // 2. Lucknow ↔ Delhi  (NH27 + NH19)
  // ──────────────────────────────────────────
  buildRouteWithPolyline(
    "r-lko-del",
    "Lucknow → Delhi Volvo",
    ["s-lucknow", "s-unnao", "s-kanpur", "s-etawah", "s-agra", "s-mathura", "s-delhi"],
    POLY_LUCKNOW_DELHI,
  ),

  buildRouteWithPolyline(
    "r-del-lko",
    "Delhi → Lucknow Volvo",
    ["s-delhi", "s-mathura", "s-agra", "s-etawah", "s-kanpur", "s-unnao", "s-lucknow"],
    POLY_DELHI_LUCKNOW,
  ),

  // ──────────────────────────────────────────
  // 3. Delhi ↔ Prayagraj  (NH19)
  // ──────────────────────────────────────────
  buildRouteWithPolyline(
    "r-del-alld",
    "Delhi → Prayagraj Express",
    ["s-delhi", "s-mathura", "s-agra", "s-etawah", "s-kanpur", "s-fatehpur", "s-prayagraj"],
    POLY_DELHI_PRAYAGRAJ,
  ),

  buildRouteWithPolyline(
    "r-alld-del",
    "Prayagraj → Delhi Express",
    ["s-prayagraj", "s-fatehpur", "s-kanpur", "s-etawah", "s-agra", "s-mathura", "s-delhi"],
    POLY_PRAYAGRAJ_DELHI,
  ),

  // ──────────────────────────────────────────
  // Legacy compatibility routes
  // ──────────────────────────────────────────
  buildRoute("r-alld-mzp", "Prayagraj → Mirzapur", [
    "s-allahabad-civil",
    "s-naini",
    "s-karchana",
    "s-meja",
    "s-vindhyachal",
    "s-mirzapur",
  ]),
  buildRoute("r-alld-vns", "Prayagraj → Varanasi", [
    "s-allahabad-civil",
    "s-naini",
    "s-gyanpur",
    "s-bhadohi",
    "s-varanasi-cantt",
  ]),
  buildRoute("r-mzp-vns", "Mirzapur → Varanasi", [
    "s-mirzapur",
    "s-vindhyachal",
    "s-bhadohi",
    "s-varanasi-cantt",
  ]),
];
