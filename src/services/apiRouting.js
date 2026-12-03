import { distanceKm } from "../utils/geo";

// Road route from the public OSRM demo server. Falls back to a straight line
// (with intermediate points so the driver still moves smoothly) if it's down.
export async function getRoute(from, to) {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error("route-failed");

    const data = await res.json();
    const route = data.routes?.[0];
    if (!route) throw new Error("no-route");

    return {
      // GeoJSON is [lng, lat]; Leaflet wants [lat, lng]. Round to keep it small.
      coords: simplify(
        route.geometry.coordinates.map(([lng, lat]) => [
          +lat.toFixed(5),
          +lng.toFixed(5),
        ]),
      ),
      distance: Math.round(route.distance), // m
      duration: Math.round(route.duration), // s
    };
  } catch {
    return straightLine(from, to);
  }
}

function straightLine(from, to) {
  const steps = 20;
  const coords = Array.from({ length: steps + 1 }, (_, i) => [
    +(from.lat + ((to.lat - from.lat) * i) / steps).toFixed(5),
    +(from.lng + ((to.lng - from.lng) * i) / steps).toFixed(5),
  ]);
  const km = distanceKm(from, to) * 1.3;
  return {
    coords,
    distance: Math.round(km * 1000),
    duration: Math.round((km / 25) * 3600), // ~25 km/h in town
  };
}

// Keeps at most ~300 points so the order row stays light.
function simplify(coords, max = 300) {
  if (coords.length <= max) return coords;
  const step = Math.ceil(coords.length / max);
  const out = coords.filter((_, i) => i % step === 0);
  const last = coords[coords.length - 1];
  if (out[out.length - 1] !== last) out.push(last);
  return out;
}
