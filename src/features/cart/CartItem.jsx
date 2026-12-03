import { formatCurrency } from "../../utils/helpers";
import { ingredientList } from "../../data/ingredients";
import { useT } from "../../i18n/LanguageContext";
import PizzaThumb from "../../ui/PizzaThumb";
import DeleteItem from "./DeleteItem";
import UpdateItemQuantity from "./UpdateItemQuantity";

function CartItem({ item }) {
  const { id, name, quantity, totalPrice, size, ingredients, custom } = item;
  const { t, lang } = useT();

  return (
    <li className="flex gap-4 py-5">
      <PizzaThumb item={item} className="h-16 w-16 sm:h-20 sm:w-20" />

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {custom && (
              <p className="font-hand text-base leading-none text-terra-600">
                {t("cart.custom")}
              </p>
            )}
            <p className="font-serif text-lg font-semibold leading-tight">
              {name}
            </p>
            <p className="text-xs font-semibold uppercase tracking-wider text-char-600">
              {t(`size.${size}.long`)}
              {custom && ` · ${t(`dough.${custom.dough}`)}`}
            </p>
          </div>
          <p className="shrink-0 font-serif text-lg font-semibold">
            {formatCurrency(totalPrice)}
          </p>
        </div>
        <p className="line-clamp-2 text-sm text-char-600 first-letter:uppercase">
          {ingredientList(ingredients, lang)}
        </p>
        <div className="mt-1 flex items-center gap-3">
          <UpdateItemQuantity id={id} currentQuantity={quantity} />
          <DeleteItem id={id} />
        </div>
      </div>
    </li>
  );
}

export default CartItem;
