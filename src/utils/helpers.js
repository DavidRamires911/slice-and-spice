import { getCurrentLang } from "../i18n/LanguageContext";

const locale = () => (getCurrentLang() === "en" ? "en-GB" : "pt-PT");

export function formatCurrency(value) {
  return new Intl.NumberFormat(locale(), {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

export function formatDate(dateStr) {
  return new Intl.DateTimeFormat(locale(), {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateStr));
}

export function formatTime(dateStr) {
  return new Intl.DateTimeFormat(locale(), {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateStr));
}

export function calcMinutesLeft(dateStr, now = Date.now()) {
  return Math.round((new Date(dateStr).getTime() - now) / 60000);
}

export const round2 = (n) => Math.round(n * 100) / 100;

// Small deterministic PRNG, so a given seed always draws the same pizza layout.
export function seededRandom(seed) {
  let h = 1779033703 ^ String(seed).length;
  for (const ch of String(seed)) {
    h = Math.imul(h ^ ch.charCodeAt(0), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str) {
  let h = 0;
  for (const ch of String(str)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

// Fires a toast notification (rendered by <Toaster />).
export function toast(message, type = "success") {
  window.dispatchEvent(
    new CustomEvent("ss-toast", { detail: { message, type, id: Date.now() } }),
  );
}
