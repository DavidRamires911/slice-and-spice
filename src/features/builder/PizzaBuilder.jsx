import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Check,
  Dices,
  Gift,
  RotateCcw,
  Share2,
  ShoppingBag,
} from "lucide-react";
import {
  BUILDER_SIZES,
  CHEESES,
  DEFAULT_PIZZA,
  DOUGHS,
  MAX_TOPPINGS,
  SAUCES,
  TOPPINGS,
  TOPPING_GROUPS,
  customPizzaIngredients,
  customPizzaPrice,
  decodePizza,
  encodePizza,
} from "../../data/builder";
import { ingredientLabel } from "../../data/ingredients";
import { useT } from "../../i18n/LanguageContext";
import { formatCurrency, hashString, toast } from "../../utils/helpers";
import { addItem } from "../cart/CartSlice";
import { getFirstName } from "../user/userSlice";
import Button from "../../ui/Button";
import PizzaCanvas from "./PizzaCanvas";

const FUN_NAMES = [
  "Ria Formosa",
  "Maré Alta",
  "Fuzeta Fire",
  "Culatra Dream",
  "Sol de Olhão",
  "Mercado Mix",
  "Levante",
  "Brisa do Sul",
];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function Section({ step, title, extra, children }) {
  return (
    <section className="card p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 font-serif text-xl font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-char-800 font-sans text-sm text-cream-50">
            {step}
          </span>
          {title}
        </h2>
        {extra}
      </div>
      {children}
    </section>
  );
}

function OptionCard({ selected, onClick, children, swatch }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`relative flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm transition-all ${
        selected
          ? "border-terra-500 bg-terra-50 shadow-sm"
          : "border-cream-300 bg-cream-50 hover:border-char-600/40"
      }`}
    >
      {swatch !== undefined && (
        <span
          className="h-6 w-6 shrink-0 rounded-full border border-black/10 shadow-inner"
          style={{
            background:
              swatch ??
              "repeating-linear-gradient(45deg,#e5d6bb 0 3px,#f8f0e3 3px 6px)",
          }}
        />
      )}
      <span className="flex-1">{children}</span>
      {selected && <Check size={16} className="shrink-0 text-terra-600" />}
    </button>
  );
}

const priceTag = (p) => (p > 0 ? `+${formatCurrency(p)}` : "");

function PizzaBuilder() {
  const { t, lang } = useT();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const firstName = useSelector(getFirstName);
  const [params] = useSearchParams();
  // A shared link (/build?p=...) opens someone else's creation, ready to tweak.
  const [shared] = useState(() =>
    params.get("p") ? decodePizza(params.get("p")) : null,
  );
  const [pizza, setPizza] = useState(shared?.pizza ?? DEFAULT_PIZZA);
  const [name, setName] = useState(shared?.name ?? "");
  const [group, setGroup] = useState("meat");

  // Is the big preview on screen? If not, the mobile bar takes over.
  const previewRef = useRef(null);
  const [previewVisible, setPreviewVisible] = useState(true);
  useEffect(() => {
    const el = previewRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => setPreviewVisible(entry.isIntersecting),
      {
        rootMargin: "-80px 0px 0px 0px",
        threshold: 0.15,
      },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const price = customPizzaPrice(pizza);
  const defaultName = firstName
    ? t("builder.nameOf", { name: firstName })
    : t("builder.defaultName");
  const full = pizza.toppings.length >= MAX_TOPPINGS;

  const set = (key) => (value) => setPizza((p) => ({ ...p, [key]: value }));

  function toggleTopping(id) {
    setPizza((p) => {
      if (p.toppings.includes(id))
        return { ...p, toppings: p.toppings.filter((x) => x !== id) };
      if (p.toppings.length >= MAX_TOPPINGS) return p;
      return { ...p, toppings: [...p.toppings, id] };
    });
  }

  function surprise() {
    const shuffled = [...TOPPINGS].sort(() => Math.random() - 0.5);
    setPizza({
      size: pick(BUILDER_SIZES).id,
      dough: pick(DOUGHS).id,
      sauce: pick(SAUCES.filter((s) => s.id !== "none")).id,
      cheese: pick(CHEESES.filter((c) => c.id !== "none")).id,
      toppings: shuffled
        .slice(0, 3 + Math.floor(Math.random() * 3))
        .map((tp) => tp.id),
    });
    setName(pick(FUN_NAMES));
  }

  async function share() {
    const finalName = name.trim() || defaultName;
    const url = `${window.location.origin}/build?p=${encodePizza(pizza, finalName)}`;
    const text = t("builder.shareText", { name: finalName });
    // Native share sheet on phones; on desktop just copy the link.
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: finalName, text, url });
        return;
      } catch (err) {
        if (err?.name === "AbortError") return; // user closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast(t("builder.shareCopied"));
    } catch {
      window.prompt(t("builder.shareManual"), url);
    }
  }

  function reset() {
    setPizza(DEFAULT_PIZZA);
    setName("");
  }

  function handleAdd(goToCart) {
    const finalName = name.trim() || defaultName;
    const config = { ...pizza, toppings: [...pizza.toppings] };
    dispatch(
      addItem({
        id: `custom-${hashString(JSON.stringify(config) + finalName)}`,
        pizzaId: "custom",
        name: finalName,
        size: pizza.size,
        custom: config,
        ingredients: customPizzaIngredients(pizza),
        quantity: 1,
        unitPrice: price,
        totalPrice: price,
      }),
    );
    toast(t("toast.added", { name: finalName }));
    if (goToCart) navigate("/cart");
  }

  const summary = [
    `${t(`size.${pizza.size}.long`)}`,
    t(`dough.${pizza.dough}`),
    ...customPizzaIngredients(pizza).map((k) => ingredientLabel(k, lang)),
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-10 sm:px-6 lg:pb-10">
      <header className="mb-10 text-center">
        <p className="font-hand text-2xl text-terra-500">
          {t("builder.kicker")}
        </p>
        <h1 className="h-display text-4xl md:text-5xl">{t("builder.title")}</h1>
        <p className="mx-auto mt-3 max-w-xl text-char-600">
          {t("builder.subtitle")}
        </p>
        {shared && (
          <p className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full bg-olive-50 px-4 py-2 text-sm font-medium text-olive-700 ring-1 ring-olive-100">
            <Gift size={16} />{" "}
            {t("builder.sharedBanner", {
              name: shared.name || t("builder.defaultName"),
            })}
          </p>
        )}
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        {/* Preview */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div
            ref={previewRef}
            className="card scroll-mt-28 overflow-hidden p-5 md:p-6"
          >
            <div className="relative mx-auto aspect-square w-full max-w-[420px]">
              <PizzaCanvas
                {...pizza}
                className="h-full w-full drop-shadow-xl"
              />
              <span className="absolute -right-1 top-2 rotate-6 rounded-lg bg-char-900 px-3 py-1.5 font-serif text-xl font-semibold text-cream-50 shadow-lg">
                {formatCurrency(price)}
              </span>
            </div>

            <label className="label mt-6" htmlFor="pizza-name">
              {t("builder.nameLabel")}
            </label>
            <input
              id="pizza-name"
              className="input font-serif text-base"
              maxLength={40}
              placeholder={defaultName}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <p className="mt-3 text-sm leading-relaxed text-char-600 first-letter:uppercase">
              {summary.join(" · ")}
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <Button onClick={() => handleAdd(false)} className="flex-1">
                <ShoppingBag size={18} /> {t("builder.add")} ·{" "}
                {formatCurrency(price)}
              </Button>
              <Button variant="secondary" onClick={() => handleAdd(true)}>
                {t("builder.addAndCheckout")}
              </Button>
            </div>
            <div className="mt-3 flex flex-wrap justify-between gap-1">
              <Button variant="ghost" onClick={surprise}>
                <Dices size={16} /> {t("builder.surprise")}
              </Button>
              <Button variant="ghost" onClick={share}>
                <Share2 size={16} /> {t("builder.share")}
              </Button>
              <Button variant="ghost" onClick={reset}>
                <RotateCcw size={16} /> {t("builder.reset")}
              </Button>
            </div>
          </div>
        </aside>

        {/* Steps */}
        <div className="space-y-5">
          <Section step="1" title={t("builder.size")}>
            <div className="grid grid-cols-3 gap-3">
              {BUILDER_SIZES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={pizza.size === s.id}
                  onClick={() => set("size")(s.id)}
                  className={`flex flex-col items-center gap-1 rounded-xl border-2 px-2 py-4 transition-all ${
                    pizza.size === s.id
                      ? "border-terra-500 bg-terra-50"
                      : "border-cream-300 bg-cream-50 hover:border-char-600/40"
                  }`}
                >
                  {/* to scale: 25 / 30 / 35 cm */}
                  <span className="grid h-16 place-items-center">
                    <PizzaCanvas
                      size="L"
                      dough={pizza.dough}
                      sauce={pizza.sauce}
                      cheese={pizza.cheese}
                      board={false}
                      animate={false}
                      style={{
                        width: (s.cm - 8) * 2,
                        height: (s.cm - 8) * 2,
                      }}
                    />
                  </span>
                  <span className="font-semibold">
                    {t(`size.${s.id}.long`)}
                  </span>
                  <span className="text-xs text-char-600">
                    {s.cm} cm · {formatCurrency(s.price)}
                  </span>
                </button>
              ))}
            </div>
          </Section>

          <Section step="2" title={t("builder.dough")}>
            <div className="grid gap-2 sm:grid-cols-2">
              {DOUGHS.map((d) => (
                <OptionCard
                  key={d.id}
                  selected={pizza.dough === d.id}
                  onClick={() => set("dough")(d.id)}
                  swatch={d.crust}
                >
                  <span className="font-medium">{t(`dough.${d.id}`)}</span>{" "}
                  <span className="text-xs text-char-600">
                    {priceTag(d.price)}
                  </span>
                  <span className="block text-xs text-char-600">
                    {t(`dough.${d.id}.desc`)}
                  </span>
                </OptionCard>
              ))}
            </div>
          </Section>

          <Section step="3" title={t("builder.sauce")}>
            <div className="grid gap-2 sm:grid-cols-2">
              {SAUCES.map((s) => (
                <OptionCard
                  key={s.id}
                  selected={pizza.sauce === s.id}
                  onClick={() => set("sauce")(s.id)}
                  swatch={s.color}
                >
                  <span className="font-medium first-letter:uppercase">
                    {s.id === "none"
                      ? t("builder.none")
                      : ingredientLabel(s.id, lang)}
                  </span>{" "}
                  <span className="text-xs text-char-600">
                    {priceTag(s.price)}
                  </span>
                </OptionCard>
              ))}
            </div>
          </Section>

          <Section step="4" title={t("builder.cheese")}>
            <div className="grid gap-2 sm:grid-cols-2">
              {CHEESES.map((c) => (
                <OptionCard
                  key={c.id}
                  selected={pizza.cheese === c.id}
                  onClick={() => set("cheese")(c.id)}
                  swatch={c.color}
                >
                  <span className="font-medium first-letter:uppercase">
                    {c.id === "none"
                      ? t("builder.none")
                      : ingredientLabel(c.id, lang)}
                  </span>{" "}
                  <span className="text-xs text-char-600">
                    {priceTag(c.price)}
                  </span>
                </OptionCard>
              ))}
            </div>
          </Section>

          <Section
            step="5"
            title={t("builder.toppings")}
            extra={
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  full
                    ? "bg-terra-500 text-cream-50"
                    : "bg-cream-200 text-char-700"
                }`}
              >
                {pizza.toppings.length}/{MAX_TOPPINGS}
              </span>
            }
          >
            <div className="no-scrollbar -mx-5 mb-4 flex gap-2 overflow-x-auto px-5 md:-mx-6 md:px-6 [&>*]:shrink-0 [&>*]:whitespace-nowrap">
              {TOPPING_GROUPS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGroup(g)}
                  aria-pressed={group === g}
                  className={`chip ${
                    group === g
                      ? "border-char-800 bg-char-800 text-cream-50"
                      : "border-cream-300 bg-cream-50 text-char-700 hover:border-char-600"
                  }`}
                >
                  {t(`builder.group.${g}`)}
                  <span className="text-xs opacity-70">
                    {pizza.toppings.filter(
                      (id) => TOPPINGS.find((x) => x.id === id)?.group === g,
                    ).length || ""}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {TOPPINGS.filter((tp) => tp.group === group).map((tp) => {
                const on = pizza.toppings.includes(tp.id);
                return (
                  <button
                    key={tp.id}
                    type="button"
                    onClick={() => toggleTopping(tp.id)}
                    disabled={!on && full}
                    aria-pressed={on}
                    className={`chip disabled:cursor-not-allowed disabled:opacity-40 ${
                      on
                        ? "border-terra-500 bg-terra-500 text-cream-50"
                        : "border-cream-300 bg-cream-50 text-char-800 hover:border-terra-400"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/10"
                      style={{ background: tp.color }}
                    />
                    <span className="first-letter:uppercase">
                      {ingredientLabel(tp.id, lang)}
                    </span>
                    <span
                      className={`text-xs ${on ? "text-cream-100" : "text-char-600"}`}
                    >
                      {tp.price > 0
                        ? `+${formatCurrency(tp.price)}`
                        : t("builder.free")}
                    </span>
                  </button>
                );
              })}
            </div>

            {full && (
              <p className="mt-3 text-sm text-terra-600">
                {t("builder.max", { max: MAX_TOPPINGS })}
              </p>
            )}
            {pizza.toppings.includes("pineapple") && (
              <p className="mt-3 font-hand text-xl text-olive-600">
                {t("builder.pineapple")}
              </p>
            )}
          </Section>
        </div>
      </div>

      {/* Phones/tablets: once the preview scrolls away, keep the pizza and price in view */}
      <div
        className={`fixed inset-x-0 bottom-0 z-[800] p-3 transition-all duration-300 lg:hidden ${
          previewVisible
            ? "pointer-events-none translate-y-full opacity-0"
            : "translate-y-0 opacity-100"
        }`}
        aria-hidden={previewVisible}
      >
        <div className="mx-auto flex max-w-xl items-center gap-3 rounded-2xl bg-char-900 p-2 pr-2.5 text-cream-50 shadow-2xl">
          <button
            type="button"
            onClick={() =>
              previewRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              })
            }
            className="shrink-0 rounded-full"
            aria-label={t("builder.seePreview")}
            tabIndex={previewVisible ? -1 : 0}
          >
            <PizzaCanvas {...pizza} animate={false} className="h-14 w-14" />
          </button>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate font-serif font-semibold">
              {name.trim() || defaultName}
            </p>
            <p className="text-sm text-crust-300">
              {formatCurrency(price)} · {pizza.toppings.length}/{MAX_TOPPINGS}
            </p>
          </div>
          <Button
            variant="primary"
            className="!px-4 !py-2.5"
            onClick={() => handleAdd(false)}
            tabIndex={previewVisible ? -1 : 0}
          >
            <ShoppingBag size={16} /> {t("builder.add")}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default PizzaBuilder;
