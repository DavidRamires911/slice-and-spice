import { useDispatch } from "react-redux";
import { Link, useLoaderData, useNavigate } from "react-router-dom";
import { ArrowRight, Receipt, RotateCcw } from "lucide-react";
import store from "../../store";
import { getOrders } from "../../services/apiRestaurant";
import { formatCurrency, formatDate, toast } from "../../utils/helpers";
import { useT } from "../../i18n/LanguageContext";
import Button from "../../ui/Button";
import PizzaThumb from "../../ui/PizzaThumb";
import { getTrackingState } from "./tracking";
import { reorder } from "./reorder";

function OrderHistory() {
  const orders = useLoaderData();
  const { t } = useT();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const now = Date.now();

  function handleReorder(order) {
    const n = reorder(order, dispatch);
    if (n) {
      toast(t("track.reordered", { count: n }));
      navigate("/cart");
    } else toast(t("track.reorderNone"), "error");
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <p className="font-hand text-2xl text-terra-500">{t("history.kicker")}</p>
        <h1 className="h-display text-4xl">{t("history.title")}</h1>
      </header>

      {orders.length === 0 ? (
        <div className="card flex flex-col items-center gap-4 p-12 text-center">
          <Receipt size={40} className="text-cream-400" />
          <p className="text-char-600">{t("history.empty")}</p>
          <Button to="/menu">{t("cart.toMenu")}</Button>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => {
            const { status } = getTrackingState(order, now);
            const live = status !== "delivered";
            const count = order.cart.reduce((s, i) => s + i.quantity, 0);
            return (
              <li key={order.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <div className="flex -space-x-3">
                  {order.cart.slice(0, 3).map((item) => (
                    <PizzaThumb key={item.id} item={item} className="h-12 w-12" />
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-bold tracking-wider">#{order.id}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        live ? "bg-terra-500 text-cream-50" : "bg-olive-100 text-olive-700"
                      }`}
                    >
                      {live && "● "}
                      {t(`status.${status}`)}
                    </span>
                  </p>
                  <p className="truncate text-sm text-char-600">
                    {formatDate(order.createdAt)} · {t("cart.items", { count })} ·{" "}
                    {order.cart.map((i) => i.name).join(", ")}
                  </p>
                </div>
                <p className="font-serif text-xl font-semibold">{formatCurrency(order.total)}</p>
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => handleReorder(order)} aria-label={t("track.reorder")}>
                    <RotateCcw size={16} />
                  </Button>
                  <Link
                    to={`/order/${order.id}`}
                    className="inline-flex items-center gap-1 rounded-full bg-char-800 px-4 py-2 text-sm font-semibold text-cream-50 hover:bg-char-900"
                  >
                    {live ? t("history.track") : t("history.view")} <ArrowRight size={15} />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export async function loader() {
  const ids = store.getState().user.orderIds;
  return getOrders(ids);
}

export default OrderHistory;
