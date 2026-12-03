import { useDispatch, useSelector } from "react-redux";
import { ArrowRight, Bike, Info } from "lucide-react";
import LinkButton from "../../ui/LinkButton";
import Button from "../../ui/Button";
import CartItem from "./CartItem";
import EmptyCart from "./EmptyCart";
import { clearCart, getCart, getTotalCartPrice } from "./CartSlice";
import { getFirstName } from "../user/userSlice";
import { DELIVERY } from "../../data/restaurant";
import { formatCurrency } from "../../utils/helpers";
import { useT } from "../../i18n/LanguageContext";

function Cart() {
  const cart = useSelector(getCart);
  const subtotal = useSelector(getTotalCartPrice);
  const firstName = useSelector(getFirstName);
  const dispatch = useDispatch();
  const { t } = useT();

  if (!cart.length) return <EmptyCart />;

  const missingForFree = DELIVERY.freeOver - subtotal;
  const belowMinimum = subtotal < DELIVERY.minOrder;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <LinkButton to="/menu">&larr; {t("cart.backToMenu")}</LinkButton>

      <h1 className="h-display mb-8 mt-4 text-4xl">
        {firstName ? t("cart.titleName", { name: firstName }) : t("cart.title")}
      </h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="card px-5 md:px-6">
          <ul className="divide-y divide-dashed divide-cream-300">
            {cart.map((item) => (
              <CartItem key={item.id} item={item} />
            ))}
          </ul>
        </div>

        <aside className="card h-fit space-y-4 p-6 lg:sticky lg:top-24">
          <h2 className="font-serif text-xl font-semibold">{t("cart.summary")}</h2>
          <div className="flex justify-between text-sm">
            <span>{t("checkout.subtotal")}</span>
            <span className="font-semibold">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-char-600">
            <span className="flex items-center gap-1.5">
              <Bike size={15} /> {t("checkout.delivery")}
            </span>
            <span>
              {missingForFree <= 0
                ? t("checkout.free")
                : t("cart.fromFee", { fee: formatCurrency(DELIVERY.baseFee) })}
            </span>
          </div>

          {missingForFree > 0 && (
            <div>
              <div className="h-2 overflow-hidden rounded-full bg-cream-200">
                <div
                  className="h-full rounded-full bg-olive-500 transition-all duration-500"
                  style={{ width: `${Math.min(100, (subtotal / DELIVERY.freeOver) * 100)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-char-600">
                {t("cart.freeDeliveryHint", { amount: formatCurrency(missingForFree) })}
              </p>
            </div>
          )}

          <div className="divider-rustic" />

          {belowMinimum && (
            <p className="flex gap-2 rounded-lg bg-terra-50 p-3 text-xs text-terra-700">
              <Info size={15} className="shrink-0" />
              {t("cart.minOrder", { amount: formatCurrency(DELIVERY.minOrder) })}
            </p>
          )}

          <Button
            to={belowMinimum ? undefined : "/order/new"}
            disabled={belowMinimum}
            className="w-full"
          >
            {t("cart.checkout")} <ArrowRight size={18} />
          </Button>
          <Button variant="ghost" className="w-full" onClick={() => dispatch(clearCart())}>
            {t("cart.clear")}
          </Button>
        </aside>
      </div>
    </div>
  );
}

export default Cart;
