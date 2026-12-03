import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { ShoppingBag, ArrowRight } from "lucide-react";
import { getTotalCartPrice, getTotalCartQuantity } from "./CartSlice";
import { formatCurrency } from "../../utils/helpers";
import { useT } from "../../i18n/LanguageContext";

// Sticky "view cart" bar on small screens.
function CartOverview() {
  const quantity = useSelector(getTotalCartQuantity);
  const total = useSelector(getTotalCartPrice);
  const { pathname } = useLocation();
  const { t } = useT();

  // (the builder shows its own bar with the pizza being made)
  if (!quantity || ["/cart", "/order/new", "/build"].includes(pathname))
    return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[800] p-3 md:hidden">
      <Link
        to="/cart"
        className="flex animate-fade-up items-center justify-between rounded-2xl bg-char-900 px-5 py-4 text-cream-50 shadow-2xl"
      >
        <span className="flex items-center gap-3 text-sm font-semibold">
          <ShoppingBag size={18} className="text-terra-400" />
          {t("cart.items", { count: quantity })} · {formatCurrency(total)}
        </span>
        <span className="flex items-center gap-1 text-sm">
          {t("cart.open")} <ArrowRight size={16} />
        </span>
      </Link>
    </div>
  );
}

export default CartOverview;
