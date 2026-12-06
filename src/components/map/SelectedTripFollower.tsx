import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import { useUiStore } from "@/store/useUiStore";
import { useLiveStore } from "@/store/useLiveStore";

/**
 * Smoothly keeps the map centered on the selected trip. The camera pans
 * as its coordinates change. Dragging the map pauses tracking until another
 * trip is selected.
 *
 * Rendered inside <MapContainer /> so it can access the leaflet map.
 */
export function SelectedTripFollower() {
  const map = useMap();
  const selectedTripId = useUiStore((s) => s.selectedTripId);
  const trip = useLiveStore((s) => (selectedTripId ? s.tripsById[selectedTripId] : undefined));
  const lastSelectionRef = useRef<string | null>(null);

  const following = useRef(true);
  useEffect(() => {
    const stopFollowing = () => {
      following.current = false;
    };
    map.on("dragstart", stopFollowing);
    return () => {
      map.off("dragstart", stopFollowing);
    };
  }, [map]);

  const lat = trip?.gps.latitude;
  const lng = trip?.gps.longitude;
  useEffect(() => {
    if (!selectedTripId || lat == null || lng == null) {
      lastSelectionRef.current = null;
      return;
    }
    const isNewSelection = lastSelectionRef.current !== selectedTripId;
    lastSelectionRef.current = selectedTripId;

    if (isNewSelection) following.current = true;
    if (!following.current) return;
    const size = map.getSize();
    const zoom = isNewSelection ? Math.max(map.getZoom(), 11) : map.getZoom();
    const point = map.project([lat, lng], zoom);
    // On narrow screens the details sheet occupies the bottom of the map.
    if (size.x < 1280) point.y += size.y * 0.16;
    const target = map.unproject(point, zoom);
    if (isNewSelection) map.setView(target, zoom, { animate: false });
    else map.panTo(target, { animate: true, duration: 0.4 });
  }, [map, selectedTripId, lat, lng]);

  return null;
}
