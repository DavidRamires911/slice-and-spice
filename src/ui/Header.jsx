import { NavLink, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { ShoppingBag } from "lucide-react";
import SearchOrder from "../features/order/SearchOrder";
import { getTotalCartQuantity } from "../features/cart/CartSlice";
import { useT } from "../i18n/LanguageContext";
import Logo from "./Logo";
import LanguageToggle from "./LanguageToggle";

const navClass = ({ isActive }) =>
  `whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
    isActive
      ? "bg-cream-50/10 text-cream-50"
      : "text-cream-200/80 hover:text-cream-50"
  }`;

function Header() {
  const { t } = useT();
  const quantity = useSelector(getTotalCartQuantity);

  const links = [
    { to: "/menu", label: t("nav.menu") },
    { to: "/build", label: t("nav.build") },
    { to: "/orders", label: t("nav.orders") },
  ];

  return (
    <header className="paper-dark sticky top-0 z-[900] border-b border-black/30 bg-char-800 text-cream-50 shadow-lg">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
        <Logo />

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={navClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <div className="hidden lg:block">
            <SearchOrder />
          </div>
          <LanguageToggle />
          <Link
            to="/cart"
            className="relative grid h-10 w-10 place-items-center rounded-full bg-terra-500 transition-colors hover:bg-terra-400"
            aria-label={t("nav.cart")}
          >
            <ShoppingBag size={19} />
            {quantity > 0 && (
              <span
                key={quantity}
                className="absolute -right-1 -top-1 grid h-5 min-w-5 animate-drop place-items-center rounded-full bg-cream-50 px-1 text-[11px] font-bold text-char-900"
              >
                {quantity}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="no-scrollbar flex items-center gap-1 overflow-x-auto border-t border-cream-50/10 px-3 py-2 md:hidden">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} className={navClass}>
            {l.label}
          </NavLink>
        ))}
        <div className="ml-auto pl-2">
          <SearchOrder compact />
        </div>
      </nav>
    </header>
  );
}

export default Header;
