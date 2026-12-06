import { useEffect, useState } from "react";
import { useLiveInit } from "@/hooks/useLiveInit";

/**
 * Client-only wrapper around BusMap. React-Leaflet touches `window` and
 * Leaflet needs a real DOM, so we mount it only after the client hydrates.
 */
export function BusMapClient() {
  useLiveInit();
  const [failed, setFailed] = useState(false);
  const [Cmp, setCmp] = useState<React.ComponentType | null>(null);

  useEffect(() => {
    let active = true;
    import("./BusMap")
      .then((m) => {
        if (active) setCmp(() => m.BusMap);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!Cmp) {
    return (
      <div className="grid h-full w-full place-items-center bg-muted/30">
        <div className="flex items-center gap-3 rounded-full bg-card px-4 py-2 text-sm text-muted-foreground shadow-sm">
          {failed ? (
            <>
              <span role="alert">The live map could not load.</span>
              <button
                type="button"
                className="font-semibold text-brand"
                onClick={() => window.location.reload()}
              >
                Reload map
              </button>
            </>
          ) : (
            <span role="status" className="flex items-center gap-3">
              <span className="h-2 w-2 animate-pulse rounded-full bg-brand" />
              Loading live map…
            </span>
          )}
        </div>
      </div>
    );
  }

  return <Cmp />;
}
