// Geocoding with OpenStreetMap Nominatim (free, no key; light usage only).
const NOMINATIM = "https://nominatim.openstreetmap.org";

function formatAddress(a = {}) {
  const street = [a.road ?? a.pedestrian ?? a.footway, a.house_number]
    .filter(Boolean)
    .join(" ");
  return {
    street: street || a.neighbourhood || a.suburb || "",
    postcode: a.postcode ?? "",
    city: a.city ?? a.town ?? a.village ?? a.municipality ?? "",
  };
}

// Coordinates -> { street, postcode, city }
export async function reverseGeocode({ lat, lng }, lang = "pt") {
  const res = await fetch(
    `${NOMINATIM}/reverse?format=jsonv2&zoom=18&addressdetails=1&lat=${lat}&lon=${lng}&accept-language=${lang}`,
  );
  if (!res.ok) throw new Error("reverse-geocode-failed");
  const data = await res.json();
  return formatAddress(data.address);
}

// Free-text address -> { lat, lng } or null
export async function geocode({ street, postcode, city }) {
  const q = [street, postcode, city, "Portugal"].filter(Boolean).join(", ");
  const res = await fetch(
    `${NOMINATIM}/search?format=jsonv2&limit=1&countrycodes=pt&q=${encodeURIComponent(q)}`,
  );
  if (!res.ok) return null;
  const [hit] = await res.json();
  return hit ? { lat: Number(hit.lat), lng: Number(hit.lon) } : null;
}

export function getBrowserPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("no-geolocation"));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      reject,
      { enableHighAccuracy: true, timeout: 10000 },
    );
  });
}
