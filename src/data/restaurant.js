// The restaurant is fictional; it sits in Olhão's old town, a few steps from the markets.
export const RESTAURANT = {
  name: "Slice & Spice",
  street: "Rua do Comércio 58",
  postcode: "8700-337",
  city: "Olhão",
  phone: "+351 289 702 314",
  email: "ola@sliceandspice.pt",
  position: { lat: 37.02705, lng: -7.8415 },
  since: 2014,
};

// Same hours every day. Times are local (Europe/Lisbon).
export const OPENING_HOURS = { open: "12:00", close: "23:30" };

export const DELIVERY = {
  radiusKm: 15, // max distance from the restaurant
  baseFee: 1.5, // up to freeKm
  freeKm: 2,
  perKm: 0.4, // each km after freeKm
  freeOver: 30, // free delivery when subtotal >= this
  minOrder: 10,
};

export const PRIORITY_RATE = 0.15; // 15% of the subtotal

export const TIP_OPTIONS = [0, 1, 2, 3];

export const PROMO_CODES = {
  OLHAO10: { type: "percent", value: 10 },
  RUSTICO5: { type: "fixed", value: 5, min: 25 },
};

export const DRIVERS = [
  { name: "Rui Martins", vehicle: "Vespa 125", plate: "AL-23-OH", rating: 4.9 },
  { name: "Inês Faria", vehicle: "Yamaha NMAX", plate: "87-RF-12", rating: 4.8 },
  { name: "Tiago Sousa", vehicle: "Honda PCX", plate: "BC-41-PZ", rating: 5.0 },
  { name: "Marta Neves", vehicle: "Vespa Primavera", plate: "AA-09-SP", rating: 4.9 },
];

// Real residential spots around Olhão, used for the "random address" demo button
// and as a fallback when an address can't be geocoded.
export const OLHAO_SPOTS = [
  { lat: 37.0336, lng: -7.8372 },
  { lat: 37.0312, lng: -7.8481 },
  { lat: 37.0364, lng: -7.8428 },
  { lat: 37.0291, lng: -7.8331 },
  { lat: 37.0392, lng: -7.8507 },
  { lat: 37.0301, lng: -7.8396 },
  { lat: 37.0349, lng: -7.8298 },
  { lat: 37.0287, lng: -7.8524 },
];

function minutesOf(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function isOpenNow(date = new Date()) {
  const now = date.getHours() * 60 + date.getMinutes();
  return (
    now >= minutesOf(OPENING_HOURS.open) && now < minutesOf(OPENING_HOURS.close)
  );
}
