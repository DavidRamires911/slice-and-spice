import { useMemo, useState } from "react";
import { useLoaderData, useSearchParams } from "react-router-dom";
import { Dices, Search, Sparkles, Wand2 } from "lucide-react";
import { getMenu } from "../../services/apiRestaurant";
import { CATEGORIES, getPizzaOfTheDay, priceFor } from "../../data/menu";
import { ingredientList } from "../../data/ingredients";
import { useT } from "../../i18n/LanguageContext";
import { formatCurrency } from "../../utils/helpers";
import Button from "../../ui/Button";
import MenuItem from "./MenuItem";
import PizzaMatch from "./PizzaMatch";

function Menu() {
  const menu = useLoaderData();
  const { t, lang } = useT();
  const [params, setParams] = useSearchParams();
  const category = params.get("c") ?? "all";
  const [query, setQuery] = useState("");
  const [quizOpen, setQuizOpen] = useState(false);
  const special = getPizzaOfTheDay();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menu.filter((p) => {
      if (category !== "all" && !p.tags.includes(category)) return false;
      if (!q) return true;
      const text =
        `${p.name} ${ingredientList(p.ingredients, lang)}`.toLowerCase();
      return text.includes(q);
    });
  }, [menu, category, query, lang]);

  function setCategory(c) {
    setParams(c === "all" ? {} : { c }, { replace: true });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="mb-8 text-center">
        <p className="font-hand text-2xl text-terra-500">{t("menu.kicker")}</p>
        <h1 className="h-display text-4xl md:text-5xl">{t("menu.title")}</h1>
        <p className="mx-auto mt-3 max-w-xl text-char-600">
          {t("menu.subtitle")}
        </p>
        <Button
          variant="secondary"
          className="mt-5"
          onClick={() => setQuizOpen(true)}
        >
          <Dices size={16} /> {t("quiz.cta")}
        </Button>
      </header>
      <PizzaMatch open={quizOpen} onClose={() => setQuizOpen(false)} />

      {/* Pizza of the day */}
      <a
        href={`#pizza-${special.id}`}
        className="paper-dark group mb-10 flex flex-col overflow-hidden rounded-3xl bg-char-800 text-cream-50 shadow-rustic sm:flex-row"
      >
        <img
          src={special.image}
          alt={special.name}
          className="photo h-48 w-full object-cover sm:h-auto sm:w-72"
        />
        <div className="flex flex-1 flex-col justify-center gap-2 p-6 md:p-8">
          <p className="flex items-center gap-2 font-hand text-2xl text-crust-300">
            <Sparkles size={18} /> {t("menu.specialTitle")}
          </p>
          <h2 className="font-serif text-3xl font-semibold">{special.name}</h2>
          <p className="text-sm text-cream-200/80 first-letter:uppercase">
            {ingredientList(special.ingredients, lang)}
          </p>
          <p className="mt-1">
            <span className="font-serif text-2xl text-crust-300">
              {formatCurrency(priceFor(special, "M"))}
            </span>{" "}
            <span className="text-sm text-cream-300/70 line-through">
              {formatCurrency(special.price)}
            </span>{" "}
            <span className="ml-1 rounded-full bg-terra-500 px-2 py-0.5 text-xs font-bold">
              −15%
            </span>
          </p>
        </div>
      </a>

      {/* Filters */}
      <div className="sticky top-[7.25rem] z-30 -mx-4 mb-8 flex flex-col gap-3 bg-cream-100/90 px-4 py-3 backdrop-blur md:top-[4.25rem] md:flex-row md:items-center md:justify-between">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`chip whitespace-nowrap ${
                category === c
                  ? "border-char-800 bg-char-800 text-cream-50"
                  : "border-cream-300 bg-cream-50 text-char-700 hover:border-char-600"
              }`}
            >
              {t(`category.${c}`)}
            </button>
          ))}
        </div>
        <label className="relative md:w-72">
          <span className="sr-only">{t("menu.search")}</span>
          <Search
            size={16}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-char-600/60"
          />
          <input
            className="input rounded-full py-2.5 pl-10"
            placeholder={t("menu.search")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <p className="py-16 text-center text-char-600">{t("menu.empty")}</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((pizza, i) => (
            <MenuItem key={pizza.id} pizza={pizza} index={i} />
          ))}

          {/* Build your own */}
          <li className="flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-terra-300 bg-terra-50/50 p-8 text-center">
            <Wand2 size={36} className="text-terra-500" />
            <h3 className="h-display text-2xl">{t("menu.buildTitle")}</h3>
            <p className="text-sm text-char-600">{t("menu.buildText")}</p>
            <Button to="/build">{t("menu.buildCta")}</Button>
          </li>
        </ul>
      )}
    </div>
  );
}

export async function loader() {
  return getMenu();
}

export default Menu;
