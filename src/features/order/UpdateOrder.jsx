import { useState } from "react";
import { useFetcher } from "react-router-dom";
import { Loader2, Star, Zap } from "lucide-react";
import Button from "../../ui/Button";
import { getOrder, updateOrder } from "../../services/apiRestaurant";
import { formatCurrency, round2 } from "../../utils/helpers";
import { useT } from "../../i18n/LanguageContext";
import { priorityPrice } from "./pricing";
import { getEstimatedDelivery } from "./tracking";

// "Make priority" while the order is still in the kitchen.
export function MakePriority({ order }) {
  const fetcher = useFetcher();
  const { t } = useT();
  const busy = fetcher.state !== "idle";

  return (
    <fetcher.Form
      method="PATCH"
      className="card flex flex-col items-start gap-4 border-terra-300 bg-terra-50/60 p-5 sm:flex-row sm:items-center"
    >
      <input type="hidden" name="intent" value="priority" />
      <Zap className="shrink-0 text-terra-500" />
      <div className="flex-1">
        <p className="font-semibold">{t("track.priorityTitle")}</p>
        <p className="text-sm text-char-600">{t("track.priorityText")}</p>
      </div>
      <Button disabled={busy}>
        {busy && <Loader2 size={16} className="animate-spin" />}
        {t("track.priorityCta", { price: formatCurrency(priorityPrice(order.subtotal)) })}
      </Button>
    </fetcher.Form>
  );
}

// Star rating once the pizza arrived.
export function RateOrder({ order }) {
  const fetcher = useFetcher();
  const { t } = useT();
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);

  if (order.rating)
    return (
      <div className="card p-5 text-center">
        <p className="mb-1 flex justify-center gap-1 text-crust-500">
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} size={22} fill={i < order.rating ? "currentColor" : "none"} />
          ))}
        </p>
        <p className="font-hand text-2xl text-char-700">{t("track.thanksRating")}</p>
        {order.review && <p className="mt-1 text-sm italic text-char-600">“{order.review}”</p>}
      </div>
    );

  return (
    <fetcher.Form method="PATCH" className="card space-y-4 p-5">
      <input type="hidden" name="intent" value="rate" />
      <input type="hidden" name="rating" value={stars} />
      <p className="font-serif text-lg font-semibold">{t("track.rateTitle")}</p>
      <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n}/5`}
            onClick={() => setStars(n)}
            onMouseEnter={() => setHover(n)}
            className="text-crust-500 transition-transform hover:scale-110"
          >
            <Star size={30} fill={n <= (hover || stars) ? "currentColor" : "none"} />
          </button>
        ))}
      </div>
      <textarea
        name="review"
        maxLength={280}
        className="input min-h-[70px]"
        placeholder={t("track.reviewPlaceholder")}
      />
      <Button disabled={!stars || fetcher.state !== "idle"}>{t("track.send")}</Button>
    </fetcher.Form>
  );
}

export async function action({ request, params }) {
  const data = Object.fromEntries(await request.formData());

  if (data.intent === "rate") {
    const rating = Math.min(5, Math.max(1, Number(data.rating)));
    await updateOrder(params.orderId, { rating, review: data.review?.trim() ?? "" });
    return null;
  }

  // priority
  const order = await getOrder(params.orderId);
  if (order.priority) return null;
  const prio = priorityPrice(order.subtotal);
  const updated = { ...order, priority: true };
  await updateOrder(params.orderId, {
    priority: true,
    priorityPrice: prio,
    total: round2(order.total + prio),
    estimatedDelivery: getEstimatedDelivery(updated),
  });
  return null;
}
