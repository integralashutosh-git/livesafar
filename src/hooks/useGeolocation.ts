import { useMemo } from "react";
import { create } from "zustand";
import { useUiStore } from "@/store/useUiStore";

export interface UserLocation {
  lat: number;
  lng: number;
  accuracy?: number;
}

export type GeoStatus = "idle" | "prompt" | "granted" | "denied" | "error" | "demo";

// Prayagraj Civil Lines — default
const DEFAULT_DEMO: UserLocation = { lat: 25.4589, lng: 81.8462 };
// Pratapgarh — midpoint of Prayagraj ↔ Lucknow
const DEMO_LKO_ALLD: UserLocation = { lat: 25.8975, lng: 81.95 };
// Kanpur — midpoint of Lucknow ↔ Delhi
const DEMO_LKO_DEL: UserLocation = { lat: 26.4499, lng: 80.3319 };
// Agra — midpoint of Delhi ↔ Prayagraj
const DEMO_DEL_ALLD: UserLocation = { lat: 27.1767, lng: 78.0081 };

const usePosition = create<{ location: UserLocation | null; status: GeoStatus }>(() => ({
  location: null,
  status: "demo",
}));

let pending: Promise<UserLocation | null> | undefined;
function request(): Promise<UserLocation | null> {
  if (pending) return pending;
  if (!navigator.geolocation) {
    usePosition.setState({ location: null, status: "error" });
    return Promise.resolve(null);
  }
  usePosition.setState({ status: "prompt" });
  pending = new Promise<UserLocation | null>((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const location = { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy };
        usePosition.setState({ location, status: "granted" });
        resolve(location);
      },
      (error) => {
        usePosition.setState({ location: null, status: error.code === 1 ? "denied" : "error" });
        resolve(null);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 },
    );
  }).finally(() => {
    pending = undefined;
  });
  return pending;
}

export function useGeolocation() {
  const { location, status } = usePosition();
  const routeQuery = useUiStore((s) => s.routeQuery);

  const activeDemoLocation = useMemo(() => {
    const from = (routeQuery.from || "").toLowerCase();
    const to = (routeQuery.to || "").toLowerCase();

    if (
      (from.includes("prayagraj") && to.includes("lucknow")) ||
      (from.includes("lucknow") && to.includes("prayagraj"))
    ) {
      return DEMO_LKO_ALLD;
    }
    if (
      (from.includes("lucknow") && to.includes("delhi")) ||
      (from.includes("delhi") && to.includes("lucknow"))
    ) {
      return DEMO_LKO_DEL;
    }
    if (
      (from.includes("delhi") && to.includes("prayagraj")) ||
      (from.includes("prayagraj") && to.includes("delhi"))
    ) {
      return DEMO_DEL_ALLD;
    }
    return DEFAULT_DEMO;
  }, [routeQuery.from, routeQuery.to]);

  return { location: location ?? activeDemoLocation, status, request, usingDemo: !location };
}
