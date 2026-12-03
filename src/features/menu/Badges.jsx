import { Flame, Leaf, Star } from "lucide-react";
import { useT } from "../../i18n/LanguageContext";

function Badges({ pizza, className = "" }) {
  const { t } = useT();
  const badges = [];

  if (pizza.house)
    badges.push(
      <span key="house" className="chip border-crust-400 bg-crust-300/90 py-0.5 text-xs text-char-900">
        <Star size={12} fill="currentColor" /> {t("badge.house")}
      </span>,
    );
  if (pizza.tags.includes("veggie"))
    badges.push(
      <span key="veg" className="chip border-olive-400 bg-olive-50/95 py-0.5 text-xs text-olive-700">
        <Leaf size={12} /> {t("badge.veggie")}
      </span>,
    );
  if (pizza.tags.includes("spicy"))
    badges.push(
      <span key="spicy" className="chip border-terra-300 bg-terra-50/95 py-0.5 text-xs text-terra-700">
        <Flame size={12} /> {t("badge.spicy")}
      </span>,
    );

  if (!badges.length) return null;
  return <div className={`flex flex-wrap gap-1.5 ${className}`}>{badges}</div>;
}

export default Badges;
