import { createFileRoute, useSearch, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { BusMapClient } from "@/components/map/BusMapClient";
import { RouteSearchPanel } from "@/components/panels/RouteSearchPanel";
import { RouteResultsPanel } from "@/components/panels/RouteResultsPanel";
import { BusDetailsPanel } from "@/components/panels/BusDetailsPanel";
import { RouteTimeline } from "@/components/panels/RouteTimeline";
import { LiveRadarAnnouncer } from "@/components/map/LiveRadarAnnouncer";
import { OfflineBanner } from "@/components/state/OfflineBanner";
import { AiAssistantPanel } from "@/components/panels/AiAssistantPanel";
import { useUiStore } from "@/store/useUiStore";

type SearchParams = {
  from?: string;
  to?: string;
  via?: string;
  trip?: string;
};

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): SearchParams => ({
    from: typeof search.from === "string" ? search.from : undefined,
    to: typeof search.to === "string" ? search.to : undefined,
    via: typeof search.via === "string" ? search.via : undefined,
    trip: typeof search.trip === "string" ? search.trip : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Live Map — BusSetu" },
      {
        name: "description",
        content:
          "See every bus moving live on the map. Filter by operator, seats, or route — track any trip in real time.",
      },
      { property: "og:title", content: "Live Bus Map — BusSetu" },
      {
        property: "og:description",
        content: "Real-time bus tracking across cities and highways. Powered by BusSetu.",
      },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const selectedTripId = useUiStore((s) => s.selectedTripId);
  const routeQueryActive = useUiStore((s) => s.routeQuery.active);
  const setRouteQuery = useUiStore((s) => s.setRouteQuery);
  const selectTrip = useUiStore((s) => s.selectTrip);
  const [searchOpen, setSearchOpen] = useState(false);
  const initializedRef = useRef(false);

  // Read TanStack Router search params (from /routes navigation or bookmarked URL)
  const searchParams = useSearch({ from: "/search" });

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const { from, to, via, trip } = searchParams;

    // Pre-fill route search if from/to params present
    if (from || to) {
      setRouteQuery({ from: from ?? "", to: to ?? "", via: via ?? "" });
      if (!trip) selectTrip(null);
    }

    // Auto-select bus if trip param present
    if (trip) {
      selectTrip(trip);
    }
  }, [searchParams, setRouteQuery, selectTrip]);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-background">
      <BusMapClient />

      {/* Top-left Back button to home */}
      <div className="absolute left-4 top-4 z-[550]">
        <Link
          to="/"
          className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-border/60 bg-background/90 px-3.5 py-2 text-xs font-bold text-foreground shadow-md backdrop-blur-md transition-all hover:bg-accent hover:text-foreground hover:scale-105 active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </Link>
      </div>

      {/* Top overlay: route search */}
      <button
        type="button"
        className="absolute left-24 top-4 z-[550] rounded-full border bg-background px-3 py-2 text-xs font-bold xl:hidden"
        aria-expanded={searchOpen}
        aria-controls="map-route-search"
        onClick={() => setSearchOpen(!searchOpen)}
      >
        {searchOpen ? "Close search" : "Search"}
      </button>
      <div
        id="map-route-search"
        className={`pointer-events-none absolute inset-x-0 top-20 z-[560] flex-col items-center px-4 xl:top-4 xl:flex ${searchOpen ? "flex" : "hidden"}`}
      >
        <RouteSearchPanel onSearch={() => setSearchOpen(false)} />
      </div>

      <div
        className={`pointer-events-none absolute inset-x-4 bottom-16 z-[550] justify-center xl:bottom-auto xl:top-28 xl:left-4 xl:right-auto xl:flex xl:justify-start ${selectedTripId ? "hidden" : "flex"}`}
      >
        {routeQueryActive ? <RouteResultsPanel /> : null}
      </div>

      {/* Right: bus details */}
      <BusDetailsPanel />

      {/* Modal: route timeline */}
      <RouteTimeline />

      {/* Screen-reader live announcements for radar changes */}
      <LiveRadarAnnouncer />

      {/* AI Assistant Chat Panel */}
      <AiAssistantPanel />

      {/* Offline / stale-data top banner */}
      <OfflineBanner />
    </div>
  );
}
