import { useDispatch } from "react-redux";
import { useLoaderData, useNavigate } from "react-router-dom";
import {
  Copy,
  FastForward,
  MapPin,
  Phone,
  RotateCcw,
  Star,
  Wallet,
  Zap,
} from "lucide-react";
import { getOrder } from "../../services/apiRestaurant";
import { RESTAURANT } from "../../data/restaurant";
import {
  formatCurrency,
  formatDate,
  formatTime,
  toast,
} from "../../utils/helpers";
import { useT } from "../../i18n/LanguageContext";
import Button from "../../ui/Button";
import OrderItem from "./OrderItem";
import DeliveryMap from "./DeliveryMap";
import StatusTimeline from "./StatusTimeline";
import LiveKitchen from "./LiveKitchen";
import { MakePriority, RateOrder } from "./UpdateOrder";
import {
  canBePrioritized,
  getTrackingState,
  getEstimatedDelivery,
} from "./tracking";
import { useSimClock } from "./useSimClock";
import { reorder } from "./reorder";

const SPEEDS = [1, 10, 60];

function Order() {
  const order = useLoaderData();
  const { t } = useT();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const eta = new Date(
    order.estimatedDelivery ?? getEstimatedDelivery(order),
  ).getTime();
  const { now, speed, setSpeed } = useSimClock({ stopAt: eta + 1000 });

  const state = getTrackingState(order, now);
  const minutesLeft = Math.max(1, Math.ceil(state.msLeft / 60000));
  const delivered = state.status === "delivered";
  const initials = order.driver?.name
    .split(" ")
    .map((w) => w[0])
    .join("");

  function copyLink() {
    navigator.clipboard?.writeText(window.location.href);
    toast(t("track.copied"));
  }

  function handleReorder() {
    const n = reorder(order, dispatch);
    if (n) {
      toast(t("track.reordered", { count: n }));
      navigate("/cart");
    } else toast(t("track.reorderNone"), "error");
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      {/* Title */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-hand text-2xl text-terra-500">
            {t("track.hello", {
              name: order.customer?.name?.split(" ")[0] ?? "",
            })}
          </p>
          <h1 className="h-display flex flex-wrap items-center gap-3 text-3xl md:text-4xl">
            {t("track.order")}{" "}
            <span className="font-sans text-2xl tracking-wider text-terra-600">
              #{order.id}
            </span>
            <button
              type="button"
              onClick={copyLink}
              aria-label={t("track.copy")}
              className="grid h-9 w-9 place-items-center rounded-full text-char-600 hover:bg-cream-200"
            >
              <Copy size={16} />
            </button>
          </h1>
          <p className="text-sm text-char-600">{formatDate(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {order.priority && (
            <span className="chip border-terra-500 bg-terra-500 text-cream-50">
              <Zap size={14} /> {t("track.priority")}
            </span>
          )}
          <span
            className={`chip ${delivered ? "border-olive-500 bg-olive-500 text-cream-50" : "border-char-800 bg-char-800 text-cream-50"}`}
          >
            {t(`status.${state.status}`)}
          </span>
        </div>
      </div>

      {/* Status banner */}
      <div className="paper-dark relative overflow-hidden rounded-3xl bg-char-800 p-6 text-cream-50 shadow-rustic md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="font-serif text-2xl font-semibold md:text-3xl">
              {t(`track.headline.${state.status}`)}
            </p>
            <p className="mt-1 text-cream-200/80">
              {delivered
                ? t("track.deliveredAt", {
                    time: formatTime(state.deliveredAt),
                  })
                : t("track.eta", { time: formatTime(eta), min: minutesLeft })}
            </p>
          </div>
          {!delivered && (
            <div className="text-right">
              <p className="font-serif text-5xl font-bold leading-none text-crust-300">
                {minutesLeft}
              </p>
              <p className="text-xs uppercase tracking-widest text-cream-300">
                {t("track.minutes")}
              </p>
            </div>
          )}
        </div>
        <div className="mt-6 h-2 overflow-hidden rounded-full bg-cream-50/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-terra-500 to-crust-400 transition-all duration-700"
            style={{
              width: `${((state.stepIndex + (delivered ? 0 : state.stepProgress)) / 4) * 100}%`,
            }}
          />
        </div>

        {/* Demo speed */}
        {!delivered && (
          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-cream-300">
            <FastForward size={14} /> {t("track.simulation")}
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                aria-pressed={speed === s}
                className={`rounded-full px-2.5 py-1 font-bold transition-colors ${
                  speed === s
                    ? "bg-cream-50 text-char-900"
                    : "bg-cream-50/10 hover:bg-cream-50/20"
                }`}
              >
                {s}×
              </button>
            ))}
          </div>
        )}
      </div>

      {canBePrioritized(order, now) && <MakePriority order={order} />}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px] [&>*]:min-w-0">
        <LiveKitchen order={order} state={state} now={now} />

        {/* Timeline */}
        <div className="card p-6">
          <h2 className="mb-5 font-serif text-xl font-semibold">
            {t("track.progress")}
          </h2>
          <StatusTimeline
            stepIndex={state.stepIndex}
            stepProgress={state.stepProgress}
          />
          {order.routeDistance > 0 && (
            <p className="mt-6 text-xs text-char-600">
              {t("track.distance", {
                km: (order.routeDistance / 1000).toFixed(1),
              })}
            </p>
          )}
        </div>
      </div>

      {/* Map + driver */}
      <div className="card relative overflow-hidden p-0">
        <div className="h-[340px] md:h-[420px]">
          <DeliveryMap
            order={order}
            driverProgress={state.driverProgress}
            status={state.status}
          />
        </div>
        {order.driver && (
          <div className="flex items-center gap-4 border-t border-cream-300 bg-cream-50 p-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-char-800 font-serif text-lg font-semibold text-cream-50">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{order.driver.name}</p>
              <p className="truncate text-sm text-char-600">
                {order.driver.vehicle} · {order.driver.plate} ·{" "}
                <Star
                  size={12}
                  className="inline -translate-y-px text-crust-500"
                  fill="currentColor"
                />{" "}
                {order.driver.rating.toFixed(1)}
              </p>
            </div>
            <a
              href={`tel:${RESTAURANT.phone.replace(/\s/g, "")}`}
              className="grid h-11 w-11 place-items-center rounded-full bg-olive-500 text-cream-50 hover:bg-olive-600"
              aria-label={t("track.call")}
            >
              <Phone size={18} />
            </a>
          </div>
        )}
      </div>

      {delivered && <RateOrder order={order} />}

      {/* Details */}
      <div className="grid gap-6 md:grid-cols-2 [&>*]:min-w-0">
        <div className="card p-6">
          <h2 className="mb-2 font-serif text-xl font-semibold">
            {t("track.items")}
          </h2>
          <ul className="divide-y divide-dashed divide-cream-300">
            {order.cart.map((item) => (
              <OrderItem item={item} key={item.id} />
            ))}
          </ul>
          <Button variant="secondary" className="mt-4" onClick={handleReorder}>
            <RotateCcw size={16} /> {t("track.reorder")}
          </Button>
        </div>

        <div className="card space-y-5 p-6">
          <div>
            <h2 className="mb-2 flex items-center gap-2 font-serif text-xl font-semibold">
              <MapPin size={18} className="text-terra-500" />{" "}
              {t("track.deliverTo")}
            </h2>
            <p className="text-sm">
              {order.address?.street}
              {order.address?.floor && `, ${order.address.floor}`}
              <br />
              {order.address?.postcode} {order.address?.city}
            </p>
            {order.address?.notes && (
              <p className="mt-1 text-sm italic text-char-600">
                “{order.address.notes}”
              </p>
            )}
            {order.approximateLocation && (
              <p className="mt-2 text-xs text-terra-600">
                {t("track.approximate")}
              </p>
            )}
          </div>

          <div>
            <h2 className="mb-2 flex items-center gap-2 font-serif text-xl font-semibold">
              <Wallet size={18} className="text-terra-500" />{" "}
              {t("track.payment")}
            </h2>
            <dl className="space-y-1.5 text-sm">
              <Line
                label={t("checkout.subtotal")}
                value={formatCurrency(order.subtotal)}
              />
              <Line
                label={t("checkout.delivery")}
                value={
                  order.deliveryFee
                    ? formatCurrency(order.deliveryFee)
                    : t("checkout.free")
                }
              />
              {order.discount > 0 && (
                <Line
                  label={`${t("checkout.discount")} (${order.promoCode})`}
                  value={`−${formatCurrency(order.discount)}`}
                />
              )}
              {order.priority && (
                <Line
                  label={t("checkout.priority")}
                  value={formatCurrency(order.priorityPrice)}
                />
              )}
              {order.tip > 0 && (
                <Line
                  label={t("checkout.tip")}
                  value={formatCurrency(order.tip)}
                />
              )}
            </dl>
            <div className="mt-3 flex items-baseline justify-between border-t-2 border-char-800 pt-2">
              <span className="font-semibold">{t("track.toPay")}</span>
              <span className="font-serif text-2xl font-bold">
                {formatCurrency(order.total)}
              </span>
            </div>
            <p className="mt-1 text-xs text-char-600">
              {t(`payment.${order.payment?.method ?? "cash"}`)}
              {order.payment?.changeFor
                ? ` · ${t("track.changeFor", { amount: formatCurrency(order.payment.changeFor) })}`
                : ""}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Line({ label, value }) {
  return (
    <div className="flex justify-between">
      <dt className="text-char-600">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export async function loader({ params }) {
  return getOrder(params.orderId);
}

export default Order;
