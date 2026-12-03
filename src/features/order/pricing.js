import { DELIVERY, PRIORITY_RATE, PROMO_CODES } from "../../data/restaurant";
import { round2 } from "../../utils/helpers";

export function deliveryFee(km, subtotal) {
  if (subtotal >= DELIVERY.freeOver) return 0;
  if (km == null) return DELIVERY.baseFee;
  const extraKm = Math.max(0, km - DELIVERY.freeKm);
  return round2(DELIVERY.baseFee + extraKm * DELIVERY.perKm);
}

// Returns { code, discount } or { error } (an i18n key).
export function applyPromo(rawCode, subtotal) {
  const code = rawCode?.trim().toUpperCase();
  if (!code) return { code: "", discount: 0 };
  const promo = PROMO_CODES[code];
  if (!promo) return { error: "checkout.promoInvalid" };
  if (promo.min && subtotal < promo.min)
    return { error: "checkout.promoMin", min: promo.min };
  const discount =
    promo.type === "percent" ? (subtotal * promo.value) / 100 : promo.value;
  return { code, discount: round2(Math.min(discount, subtotal)) };
}

export function priorityPrice(subtotal) {
  return round2(subtotal * PRIORITY_RATE);
}

export function computeTotals({ subtotal, km, promoCode, priority, tip = 0 }) {
  const promo = applyPromo(promoCode, subtotal);
  const discount = promo.error ? 0 : promo.discount;
  const fee = deliveryFee(km, subtotal);
  const prio = priority ? priorityPrice(subtotal) : 0;
  return {
    subtotal: round2(subtotal),
    deliveryFee: fee,
    discount,
    promoCode: promo.error ? "" : promo.code,
    priorityPrice: prio,
    tip: Number(tip) || 0,
    total: round2(subtotal - discount + fee + prio + (Number(tip) || 0)),
  };
}
