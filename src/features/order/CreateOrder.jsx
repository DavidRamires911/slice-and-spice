import { useState } from "react";
import { useSelector } from "react-redux";
import { Form, redirect, useActionData, useNavigation } from "react-router-dom";
import {
  Banknote,
  Bike,
  CheckCircle2,
  CreditCard,
  Crosshair,
  Loader2,
  MapPin,
  PenLine,
  Shuffle,
  Smartphone,
  Tag,
  Zap,
} from "lucide-react";
import Button from "../../ui/Button";
import LinkButton from "../../ui/LinkButton";
import PizzaThumb from "../../ui/PizzaThumb";
import EmptyCart from "../cart/EmptyCart";
import store from "../../store";
import { clearCart, getCart, getTotalCartPrice } from "../cart/CartSlice";
import { addOrderId, getProfile, saveProfile } from "../user/userSlice";
import { createOrder } from "../../services/apiRestaurant";
import {
  geocode,
  getBrowserPosition,
  reverseGeocode,
} from "../../services/apiGeocoding";
import { getRoute } from "../../services/apiRouting";
import {
  DELIVERY,
  DRIVERS,
  OLHAO_SPOTS,
  PRIORITY_RATE,
  RESTAURANT,
  TIP_OPTIONS,
} from "../../data/restaurant";
import { distanceKm } from "../../utils/geo";
import { formatCurrency } from "../../utils/helpers";
import { useT } from "../../i18n/LanguageContext";
import { applyPromo, computeTotals } from "./pricing";
import { getEstimatedDelivery } from "./tracking";
import { PizzaBox } from "./LiveKitchen";

const isValidPhone = (str) => {
  const s = str.replace(/[\s\-().]/g, "");
  if (!/^\+?\d{9,15}$/.test(s)) return false;
  if (/^\d{9}$/.test(s)) return /^[29]/.test(s); // Portuguese numbers
  return true;
};
const BOX_NOTE_MAX = 40;
const isValidEmail = (str) => !str || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str);
const isValidPostcode = (str) => !str || /^\d{4}(-\d{3})?$/.test(str.trim());

function randomOlhaoPoint() {
  const spot = OLHAO_SPOTS[Math.floor(Math.random() * OLHAO_SPOTS.length)];
  const jitter = () => (Math.random() - 0.5) * 0.0016;
  return {
    lat: +(spot.lat + jitter()).toFixed(6),
    lng: +(spot.lng + jitter()).toFixed(6),
  };
}

const PAYMENTS = [
  { id: "cash", icon: Banknote },
  { id: "mbway", icon: Smartphone },
  { id: "card", icon: CreditCard },
];

function Field({ label, error, children, className = "" }) {
  const { t } = useT();
  return (
    <div className={className}>
      <label className="label">{label}</label>
      {children}
      {error && <p className="field-error">{t(error)}</p>}
    </div>
  );
}

function Section({ title, children, icon: Icon }) {
  return (
    <section className="card p-5 md:p-6">
      <h2 className="mb-5 flex items-center gap-2 font-serif text-xl font-semibold">
        {Icon && <Icon size={20} className="text-terra-500" />} {title}
      </h2>
      {children}
    </section>
  );
}

function CreateOrder() {
  const { t, lang } = useT();
  const cart = useSelector(getCart);
  const subtotal = useSelector(getTotalCartPrice);
  const profile = useSelector(getProfile);
  const navigation = useNavigation();
  const actionData = useActionData();
  const errors = actionData?.errors ?? {};
  const isSubmitting = navigation.state !== "idle";

  const [fields, setFields] = useState({ notes: "", ...profile });
  const [location, setLocation] = useState({ status: "idle" });
  const [payment, setPayment] = useState("cash");
  const [priority, setPriority] = useState(false);
  const [tip, setTip] = useState(0);
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState(null);
  const [remember, setRemember] = useState(true);
  const [boxNote, setBoxNote] = useState("");

  // While redirecting after a successful order the cart is already empty: keep the form.
  if (!cart.length && navigation.state === "idle") return <EmptyCart />;

  const totals = computeTotals({
    subtotal,
    km: location.status === "ok" ? location.km : null,
    promoCode: promo?.code,
    priority,
    tip,
  });

  function update(key) {
    return (e) => {
      setFields((f) => ({ ...f, [key]: e.target.value }));
      if (
        ["street", "postcode", "city"].includes(key) &&
        location.status !== "idle"
      )
        setLocation({ status: "idle" });
    };
  }

  function acceptPosition(position, source) {
    const km = distanceKm(RESTAURANT.position, position);
    if (km > DELIVERY.radiusKm)
      setLocation({ status: "far", km, position, source });
    else setLocation({ status: "ok", km, position, source });
  }

  async function fillFrom(position, source) {
    try {
      const addr = await reverseGeocode(position, lang);
      setFields((f) => ({
        ...f,
        street: addr.street || f.street,
        postcode: addr.postcode || f.postcode,
        city: addr.city || f.city,
      }));
    } catch {
      // keep whatever the user typed; the coordinates are what matter for delivery
    }
    acceptPosition(position, source);
  }

  async function useMyLocation() {
    setLocation({ status: "loading" });
    try {
      const position = await getBrowserPosition();
      await fillFrom(position, "gps");
    } catch {
      setLocation({ status: "error", message: "checkout.gpsError" });
    }
  }

  async function useRandomAddress() {
    setLocation({ status: "loading" });
    await fillFrom(randomOlhaoPoint(), "random");
  }

  async function verifyAddress() {
    if (!fields.street.trim() || location.status === "loading") return;
    setLocation({ status: "loading" });
    const position = await geocode(fields).catch(() => null);
    if (position) acceptPosition(position, "geocode");
    else setLocation({ status: "error", message: "checkout.addressNotFound" });
  }

  function handleApplyPromo() {
    const result = applyPromo(promoInput, subtotal);
    if (result.error) setPromo({ error: result.error, min: result.min });
    else setPromo(result.code ? result : null);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <LinkButton to="/cart">&larr; {t("checkout.backToCart")}</LinkButton>
      <h1 className="h-display mb-8 mt-4 text-4xl">{t("checkout.title")}</h1>

      <Form method="POST" className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          {/* Customer */}
          <Section title={t("checkout.you")}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={t("checkout.name")}
                error={errors.name}
                className="sm:col-span-2"
              >
                <input
                  className="input"
                  name="name"
                  autoComplete="name"
                  value={fields.name}
                  onChange={update("name")}
                  required
                />
              </Field>
              <Field label={t("checkout.phone")} error={errors.phone}>
                <input
                  className="input"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="912 345 678"
                  value={fields.phone}
                  onChange={update("phone")}
                  required
                />
              </Field>
              <Field
                label={`${t("checkout.email")} (${t("common.optional")})`}
                error={errors.email}
              >
                <input
                  className="input"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={fields.email}
                  onChange={update("email")}
                />
              </Field>
            </div>
          </Section>

          {/* Address */}
          <Section title={t("checkout.address")} icon={MapPin}>
            <div className="mb-5 flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={useMyLocation}
                disabled={location.status === "loading"}
              >
                <Crosshair size={16} /> {t("checkout.useLocation")}
              </Button>
              <Button
                variant="secondary"
                onClick={useRandomAddress}
                disabled={location.status === "loading"}
              >
                <Shuffle size={16} /> {t("checkout.randomAddress")}
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-6">
              <Field
                label={t("checkout.street")}
                error={errors.street}
                className="sm:col-span-4"
              >
                <input
                  className="input"
                  name="street"
                  autoComplete="street-address"
                  placeholder="Rua ..., 12"
                  value={fields.street}
                  onChange={update("street")}
                  onBlur={() => location.status === "idle" && verifyAddress()}
                  required
                />
              </Field>
              <Field label={t("checkout.floor")} className="sm:col-span-2">
                <input
                  className="input"
                  name="floor"
                  placeholder="2º Esq."
                  value={fields.floor}
                  onChange={update("floor")}
                />
              </Field>
              <Field
                label={t("checkout.postcode")}
                error={errors.postcode}
                className="sm:col-span-2"
              >
                <input
                  className="input"
                  name="postcode"
                  autoComplete="postal-code"
                  placeholder="8700-000"
                  value={fields.postcode}
                  onChange={update("postcode")}
                />
              </Field>
              <Field label={t("checkout.city")} className="sm:col-span-4">
                <input
                  className="input"
                  name="city"
                  autoComplete="address-level2"
                  value={fields.city}
                  onChange={update("city")}
                  required
                />
              </Field>
              <Field
                label={`${t("checkout.notes")} (${t("common.optional")})`}
                className="sm:col-span-6"
              >
                <textarea
                  className="input min-h-[80px] resize-y"
                  name="notes"
                  placeholder={t("checkout.notesPlaceholder")}
                  value={fields.notes}
                  onChange={update("notes")}
                />
              </Field>
            </div>

            {/* Address status */}
            <div className="mt-4 text-sm" aria-live="polite">
              {location.status === "idle" && fields.street.trim() && (
                <button
                  type="button"
                  onClick={verifyAddress}
                  className="font-medium text-terra-600 underline-offset-4 hover:underline"
                >
                  {t("checkout.verify")}
                </button>
              )}
              {location.status === "loading" && (
                <p className="flex items-center gap-2 text-char-600">
                  <Loader2 size={16} className="animate-spin" />{" "}
                  {t("checkout.locating")}
                </p>
              )}
              {location.status === "ok" && (
                <p className="flex items-center gap-2 rounded-lg bg-olive-50 px-3 py-2 text-olive-700">
                  <CheckCircle2 size={16} />
                  {t("checkout.inZone", { km: location.km.toFixed(1) })} ·{" "}
                  {totals.deliveryFee === 0
                    ? t("checkout.free")
                    : formatCurrency(totals.deliveryFee)}
                </p>
              )}
              {location.status === "far" && (
                <p className="field-error">
                  {t("checkout.tooFar", {
                    km: location.km.toFixed(0),
                    max: DELIVERY.radiusKm,
                  })}
                </p>
              )}
              {location.status === "error" && (
                <p className="field-error">{t(location.message)}</p>
              )}
              {errors.address && (
                <p className="field-error">
                  {t(errors.address, { max: DELIVERY.radiusKm })}
                </p>
              )}
            </div>
          </Section>

          {/* Payment */}
          <Section title={t("checkout.payment")}>
            <div className="grid gap-3 sm:grid-cols-3">
              {PAYMENTS.map(({ id, icon: Icon }) => (
                <label
                  key={id}
                  className={`flex cursor-pointer flex-col gap-2 rounded-xl border-2 p-4 transition-all ${
                    payment === id
                      ? "border-terra-500 bg-terra-50"
                      : "border-cream-300 bg-cream-50 hover:border-char-600/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={id}
                    checked={payment === id}
                    onChange={() => setPayment(id)}
                    className="sr-only"
                  />
                  <Icon
                    size={22}
                    className={
                      payment === id ? "text-terra-600" : "text-char-600"
                    }
                  />
                  <span className="text-sm font-semibold">
                    {t(`payment.${id}`)}
                  </span>
                  <span className="text-xs text-char-600">
                    {t(`payment.${id}.desc`)}
                  </span>
                </label>
              ))}
            </div>
            {payment === "cash" && (
              <Field
                label={`${t("checkout.changeFor")} (${t("common.optional")})`}
                className="mt-4 sm:w-1/2"
              >
                <input
                  className="input"
                  name="changeFor"
                  type="number"
                  min="0"
                  step="5"
                  placeholder="50"
                />
              </Field>
            )}
          </Section>

          {/* Extras */}
          <Section title={t("checkout.extras")}>
            <label className="flex cursor-pointer items-start gap-4 rounded-xl border-2 border-cream-300 bg-cream-50 p-4 has-[:checked]:border-terra-500 has-[:checked]:bg-terra-50">
              <input
                type="checkbox"
                checked={priority}
                onChange={(e) => setPriority(e.target.checked)}
                className="mt-1 h-5 w-5 accent-terra-500"
              />
              <span className="flex-1">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Zap size={16} className="text-terra-500" />{" "}
                  {t("checkout.priority")}
                </span>
                <span className="text-sm text-char-600">
                  {t("checkout.priorityDesc", { pct: PRIORITY_RATE * 100 })}
                </span>
              </span>
              <span className="text-sm font-semibold">
                +{formatCurrency(subtotal * PRIORITY_RATE)}
              </span>
            </label>

            <div className="mt-6 grid items-center gap-5 sm:grid-cols-[1fr_150px]">
              <div>
                <p className="label flex items-center gap-1.5">
                  <PenLine size={14} /> {t("checkout.boxNote")}
                </p>
                <input
                  className="input font-hand text-xl"
                  name="boxNote"
                  maxLength={BOX_NOTE_MAX}
                  placeholder={t("checkout.boxNotePlaceholder")}
                  value={boxNote}
                  onChange={(e) => setBoxNote(e.target.value)}
                />
                <p className="mt-1.5 flex justify-between text-xs text-char-600">
                  <span>{t("checkout.boxNoteHint")}</span>
                  <span>
                    {boxNote.length}/{BOX_NOTE_MAX}
                  </span>
                </p>
              </div>
              <PizzaBox
                note={boxNote || t("kitchen.boxDefault")}
                className="mx-auto max-w-[150px] -rotate-3"
              />
            </div>

            <p className="label mt-6">{t("checkout.tip")}</p>
            <div className="flex flex-wrap gap-2">
              {TIP_OPTIONS.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setTip(v)}
                  aria-pressed={tip === v}
                  className={`chip ${tip === v ? "border-char-800 bg-char-800 text-cream-50" : "border-cream-300 bg-cream-50 hover:border-char-600"}`}
                >
                  {v === 0 ? t("checkout.noTip") : formatCurrency(v)}
                </button>
              ))}
            </div>

            <p className="label mt-6">{t("checkout.promo")}</p>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag
                  size={16}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-char-600/60"
                />
                <input
                  className="input pl-10 uppercase"
                  placeholder="OLHAO10"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleApplyPromo();
                    }
                  }}
                />
              </div>
              <Button variant="dark" onClick={handleApplyPromo}>
                {t("checkout.apply")}
              </Button>
            </div>
            {promo?.error && (
              <p className="field-error">
                {t(promo.error, { min: formatCurrency(promo.min ?? 0) })}
              </p>
            )}
            {promo?.code && (
              <p className="mt-2 text-sm font-medium text-olive-600">
                ✓{" "}
                {t("checkout.promoApplied", {
                  code: promo.code,
                  amount: formatCurrency(totals.discount),
                })}
              </p>
            )}
          </Section>
        </div>

        {/* Summary */}
        <aside className="h-fit lg:sticky lg:top-24">
          <div className="card space-y-4 p-6">
            <h2 className="font-serif text-xl font-semibold">
              {t("checkout.yourOrder")}
            </h2>
            <ul className="space-y-3">
              {cart.map((item) => (
                <li key={item.id} className="flex items-center gap-3 text-sm">
                  <PizzaThumb item={item} className="h-10 w-10" />
                  <span className="flex-1">
                    <span className="font-semibold">{item.quantity}×</span>{" "}
                    {item.name}{" "}
                    <span className="text-char-600">
                      ({t(`size.${item.size}`)})
                    </span>
                  </span>
                  <span className="font-medium">
                    {formatCurrency(item.totalPrice)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="divider-rustic" />

            <dl className="space-y-2 text-sm">
              <Row
                label={t("checkout.subtotal")}
                value={formatCurrency(totals.subtotal)}
              />
              <Row
                label={
                  <span className="flex items-center gap-1.5">
                    <Bike size={14} /> {t("checkout.delivery")}
                    {location.status !== "ok" && totals.deliveryFee > 0 && (
                      <span className="text-xs text-char-600">
                        ({t("checkout.estimate")})
                      </span>
                    )}
                  </span>
                }
                value={
                  totals.deliveryFee === 0
                    ? t("checkout.free")
                    : formatCurrency(totals.deliveryFee)
                }
              />
              {totals.discount > 0 && (
                <Row
                  label={`${t("checkout.discount")} (${totals.promoCode})`}
                  value={`−${formatCurrency(totals.discount)}`}
                  accent
                />
              )}
              {priority && (
                <Row
                  label={t("checkout.priority")}
                  value={formatCurrency(totals.priorityPrice)}
                />
              )}
              {tip > 0 && (
                <Row label={t("checkout.tip")} value={formatCurrency(tip)} />
              )}
            </dl>

            <div className="flex items-baseline justify-between border-t-2 border-char-800 pt-3">
              <span className="font-semibold">{t("checkout.total")}</span>
              <span className="font-serif text-2xl font-bold">
                {formatCurrency(totals.total)}
              </span>
            </div>

            <label className="flex items-center gap-2 text-sm text-char-600">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 accent-terra-500"
              />
              {t("checkout.remember")}
            </label>

            {/* data the action needs */}
            <input type="hidden" name="cart" value={JSON.stringify(cart)} />
            <input
              type="hidden"
              name="position"
              value={
                location.position && location.status === "ok"
                  ? JSON.stringify(location.position)
                  : ""
              }
            />
            <input type="hidden" name="priority" value={String(priority)} />
            <input type="hidden" name="tip" value={tip} />
            <input type="hidden" name="promo" value={promo?.code ?? ""} />
            <input type="hidden" name="remember" value={String(remember)} />

            {errors.form && <p className="field-error">{t(errors.form)}</p>}

            <Button
              type="submit"
              className="w-full"
              disabled={
                isSubmitting ||
                location.status === "loading" ||
                location.status === "far"
              }
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />{" "}
                  {t("checkout.placing")}
                </>
              ) : (
                t("checkout.placeOrder", {
                  total: formatCurrency(totals.total),
                })
              )}
            </Button>
            <p className="text-center text-xs text-char-600">
              {t(`checkout.payOnDelivery.${payment}`)}
            </p>
          </div>
        </aside>
      </Form>
    </div>
  );
}

function Row({ label, value, accent }) {
  return (
    <div className={`flex justify-between ${accent ? "text-olive-600" : ""}`}>
      <dt>{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

export async function action({ request }) {
  const data = Object.fromEntries(await request.formData());
  const cart = JSON.parse(data.cart);

  // 1) Validate
  const errors = {};
  if (!data.name?.trim()) errors.name = "checkout.err.name";
  if (!isValidPhone(data.phone ?? "")) errors.phone = "checkout.err.phone";
  if (!isValidEmail(data.email ?? "")) errors.email = "checkout.err.email";
  if (!data.street?.trim()) errors.street = "checkout.err.street";
  if (!isValidPostcode(data.postcode ?? ""))
    errors.postcode = "checkout.err.postcode";
  if (!cart.length) errors.form = "checkout.err.emptyCart";
  if (Object.keys(errors).length) return { errors };

  // 2) Locate the customer. Fall back to a random spot in Olhão so the demo always works.
  let position = data.position ? JSON.parse(data.position) : null;
  let approximateLocation = false;
  if (!position) {
    position = await geocode(data).catch(() => null);
    if (!position) {
      position = randomOlhaoPoint();
      approximateLocation = true;
    }
  }
  const km = distanceKm(RESTAURANT.position, position);
  if (km > DELIVERY.radiusKm)
    return { errors: { address: "checkout.err.far" } };

  // 3) Route + totals
  const route = await getRoute(RESTAURANT.position, position);
  const subtotal = cart.reduce((s, i) => s + i.totalPrice, 0);
  const priority = data.priority === "true";
  const totals = computeTotals({
    subtotal,
    km,
    promoCode: data.promo,
    priority,
    tip: data.tip,
  });
  const createdAt = new Date().toISOString();

  const order = {
    createdAt,
    customer: {
      name: data.name.trim(),
      phone: data.phone.trim(),
      email: data.email?.trim() ?? "",
    },
    address: {
      street: data.street.trim(),
      floor: data.floor?.trim() ?? "",
      postcode: data.postcode?.trim() ?? "",
      city: data.city?.trim() ?? "",
      notes: data.notes?.trim() ?? "",
    },
    position,
    approximateLocation,
    cart,
    ...totals,
    priority,
    payment: {
      method: data.payment,
      changeFor: data.changeFor ? Number(data.changeFor) : null,
    },
    route: route.coords,
    routeDistance: route.distance,
    routeDuration: route.duration,
    boxNote: data.boxNote?.trim().slice(0, BOX_NOTE_MAX) ?? "",
    driver: DRIVERS[Math.floor(Math.random() * DRIVERS.length)],
  };
  order.estimatedDelivery = getEstimatedDelivery(order);

  let newOrder;
  try {
    newOrder = await createOrder(order);
  } catch {
    return { errors: { form: "checkout.err.create" } };
  }

  // 4) Housekeeping
  store.dispatch(clearCart());
  store.dispatch(addOrderId(newOrder.id));
  if (data.remember === "true")
    store.dispatch(
      saveProfile({
        name: order.customer.name,
        phone: order.customer.phone,
        email: order.customer.email,
        street: order.address.street,
        floor: order.address.floor,
        postcode: order.address.postcode,
        city: order.address.city,
      }),
    );

  return redirect(`/order/${newOrder.id}`);
}

export default CreateOrder;
