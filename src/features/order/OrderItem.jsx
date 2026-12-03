import { formatCurrency } from "../../utils/helpers";
import { ingredientList } from "../../data/ingredients";
import { useT } from "../../i18n/LanguageContext";
import PizzaThumb from "../../ui/PizzaThumb";

function OrderItem({ item }) {
  const { quantity, name, totalPrice, size, ingredients } = item;
  const { t, lang } = useT();

  return (
    <li className="flex items-center gap-4 py-3">
      <PizzaThumb item={item} className="h-12 w-12" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-4 text-sm">
          <p>
            <span className="font-bold">{quantity}&times;</span> {name}{" "}
            <span className="text-char-600">({t(`size.${size}`)})</span>
          </p>
          <p className="font-semibold">{formatCurrency(totalPrice)}</p>
        </div>
        <p className="truncate text-xs text-char-600 first-letter:uppercase">
          {ingredientList(ingredients, lang)}
        </p>
      </div>
    </li>
  );
}

export default OrderItem;
