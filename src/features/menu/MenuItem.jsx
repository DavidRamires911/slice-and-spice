import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus } from "lucide-react";
import Button from "../../ui/Button";
import { formatCurrency, toast } from "../../utils/helpers";
import { addItem, cartLineId, getCurrentQuantityById } from "../cart/CartSlice";
import UpdateItemQuantity from "../cart/UpdateItemQuantity";
import { priceFor, SIZE_DELTA, getPizzaOfTheDay } from "../../data/menu";
import { ingredientList } from "../../data/ingredients";
import { useT } from "../../i18n/LanguageContext";
import SizePicker from "./SizePicker";
import Badges from "./Badges";

export function makeCartLine(pizza, size) {
  const unitPrice = priceFor(pizza, size);
  return {
    id: cartLineId(pizza.id, size),
    pizzaId: pizza.id,
    name: pizza.name,
    size,
    image: pizza.image,
    ingredients: pizza.ingredients,
    quantity: 1,
    unitPrice,
    totalPrice: unitPrice,
  };
}

function MenuItem({ pizza, index = 0 }) {
  const dispatch = useDispatch();
  const { t, lang } = useT();
  const [size, setSize] = useState("M");
  const { name, ingredients, soldOut, image } = pizza;

  const lineId = cartLineId(pizza.id, size);
  const currentQuantity = useSelector(getCurrentQuantityById(lineId));
  const isSpecial = getPizzaOfTheDay().id === pizza.id;
  const price = priceFor(pizza, size);
  const fullPrice = pizza.price + SIZE_DELTA[size];

  function handleAdd() {
    dispatch(addItem(makeCartLine(pizza, size)));
    toast(t("toast.added", { name: `${name} (${t(`size.${size}`)})` }));
  }

  return (
    <li
      id={`pizza-${pizza.id}`}
      className="card group flex scroll-mt-48 animate-fade-up flex-col overflow-hidden"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
        <img
          src={image}
          alt={name}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
            soldOut ? "grayscale" : "photo"
          }`}
        />
        <Badges pizza={pizza} className="absolute left-3 top-3" />
        {isSpecial && (
          <span className="absolute right-3 top-3 rotate-3 rounded-md bg-terra-500 px-2.5 py-1 font-hand text-lg leading-none text-cream-50 shadow-lg">
            {t("menu.special")} −15%
          </span>
        )}
        {soldOut && (
          <div className="absolute inset-0 grid place-items-center bg-char-900/40">
            <span className="-rotate-6 rounded-lg border-4 border-cream-50 px-4 py-1 font-serif text-2xl font-bold uppercase tracking-widest text-cream-50">
              {t("menu.soldOut")}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="h-display text-xl">{name}</h3>
        <p className="text-sm leading-relaxed text-char-600 first-letter:uppercase">
          {ingredientList(ingredients, lang)}
        </p>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
          <div>
            <SizePicker value={size} onChange={setSize} disabled={soldOut} />
            <p className="mt-2 flex items-baseline gap-2">
              <span className="font-serif text-xl font-semibold text-char-900">
                {formatCurrency(price)}
              </span>
              {isSpecial && (
                <span className="text-sm text-char-600 line-through">
                  {formatCurrency(fullPrice)}
                </span>
              )}
            </p>
          </div>

          {!soldOut &&
            (currentQuantity > 0 ? (
              <UpdateItemQuantity id={lineId} currentQuantity={currentQuantity} />
            ) : (
              <Button variant="small" onClick={handleAdd} aria-label={`${t("menu.add")} ${name}`}>
                <Plus size={14} /> {t("menu.add")}
              </Button>
            ))}
        </div>
      </div>
    </li>
  );
}

export default MenuItem;
