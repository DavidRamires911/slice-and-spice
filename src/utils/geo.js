const R = 6371; // earth radius, km

const toRad = (d) => (d * Math.PI) / 180;
const toDeg = (r) => (r * 180) / Math.PI;

export function distanceKm(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function bearing(a, b) {
  const y = Math.sin(toRad(b.lng - a.lng)) * Math.cos(toRad(b.lat));
  const x =
    Math.cos(toRad(a.lat)) * Math.sin(toRad(b.lat)) -
    Math.sin(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.cos(toRad(b.lng - a.lng));
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

// Returns the point at fraction t (0..1) of a polyline's length, and the heading there.
// coords: [[lat, lng], ...]
export function pointAlong(coords, t) {
  if (!coords?.length) return null;
  if (coords.length === 1 || t <= 0)
    return { lat: coords[0][0], lng: coords[0][1], heading: 0, index: 0 };

  const pts = coords.map(([lat, lng]) => ({ lat, lng }));
  const segs = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = distanceKm(pts[i - 1], pts[i]);
    segs.push(d);
    total += d;
  }

  const target = Math.min(1, t) * total;
  let acc = 0;
  for (let i = 0; i < segs.length; i++) {
    if (acc + segs[i] >= target || i === segs.length - 1) {
      const f = segs[i] === 0 ? 0 : Math.min(1, (target - acc) / segs[i]);
      const a = pts[i];
      const b = pts[i + 1];
      return {
        lat: a.lat + (b.lat - a.lat) * f,
        lng: a.lng + (b.lng - a.lng) * f,
        heading: bearing(a, b),
        index: i + 1,
      };
    }
    acc += segs[i];
  }
  const last = pts[pts.length - 1];
  return { ...last, heading: 0, index: pts.length - 1 };
}
