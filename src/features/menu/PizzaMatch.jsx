import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { RotateCcw, ShoppingBag, X } from "lucide-react";
import { PIZZAS, priceFor } from "../../data/menu";
import { ingredientList } from "../../data/ingredients";
import { useT } from "../../i18n/LanguageContext";
import { formatCurrency, toast } from "../../utils/helpers";
import { addItem } from "../cart/CartSlice";
import { makeCartLine } from "./MenuItem";
import Button from "../../ui/Button";
import PizzaSpinner from "../../ui/PizzaSpinner";

const MEATS = [
  "pepperoni",
  "spicy_salami",
  "chourico",
  "prosciutto",
  "ham",
  "bacon",
  "chicken",
];
const CHEESES = [
  "mozzarella",
  "buffalo",
  "gorgonzola",
  "parmesan",
  "goat_cheese",
  "ricotta",
];

// Each answer nudges the score of every pizza: by tag, by ingredient, or for house specials.
const QUESTIONS = [
  {
    id: "mood",
    options: [
      { id: "classic", emoji: "🛋️", tags: { classic: 3 } },
      { id: "adventure", emoji: "🧭", tags: { gourmet: 3 } },
      { id: "fire", emoji: "🔥", tags: { spicy: 4 } },
      { id: "green", emoji: "🌱", tags: { veggie: 3 } },
    ],
  },
  {
    id: "base",
    options: [
      { id: "meat", emoji: "🥓", each: { list: MEATS, points: 2 } },
      { id: "sea", emoji: "🐟", ings: { tuna: 6 } },
      {
        id: "garden",
        emoji: "🥬",
        tags: { veggie: 3 },
        each: { list: MEATS, points: -4 },
      },
      { id: "any", emoji: "🤷", house: 1 },
    ],
  },
  {
    id: "heat",
    options: [
      { id: "none", emoji: "🧊", tags: { spicy: -5 } },
      { id: "little", emoji: "🌶️", tags: { spicy: 1 } },
      { id: "lots", emoji: "🌋", tags: { spicy: 3 }, ings: { chili: 2 } },
    ],
  },
  {
    id: "vibe",
    options: [
      { id: "cheese", emoji: "🧀", each: { list: CHEESES, points: 1.5 } },
      {
        id: "sweet",
        emoji: "🍯",
        ings: { honey: 3, figs: 3, prosciutto: 2, truffle: 2 },
      },
      { id: "local", emoji: "⚓", house: 4 },
      {
        id: "fresh",
        emoji: "🍃",
        ings: { arugula: 2, cherry_tomato: 2, basil: 2, spinach: 2, pesto: 2 },
      },
    ],
  },
];

function scorePizza(pizza, answers) {
  let score = 0;
  answers.forEach((optId, q) => {
    const opt = QUESTIONS[q].options.find((o) => o.id === optId);
    for (const [tag, pts] of Object.entries(opt.tags ?? {}))
      if (pizza.tags.includes(tag)) score += pts;
    for (const [ing, pts] of Object.entries(opt.ings ?? {}))
      if (pizza.ingredients.includes(ing)) score += pts;
    if (opt.each)
      score +=
        pizza.ingredients.filter((i) => opt.each.list.includes(i)).length *
        opt.each.points;
    if (opt.house && pizza.house) score += opt.house;
  });
  return score;
}

// Best match first. Ties are broken by the answers themselves, so the same answers
// always give the same pizza but different answers shuffle the ties.
function rankPizzas(answers) {
  const salt = answers.join("|");
  const tiebreak = (id) =>
    [...(id + salt)].reduce((h, c) => (h * 33 + c.charCodeAt(0)) >>> 0, 5381);
  return PIZZAS.filter((p) => !p.soldOut)
    .map((p) => ({ pizza: p, score: scorePizza(p, answers) }))
    .sort(
      (a, b) =>
        b.score - a.score || tiebreak(a.pizza.id) - tiebreak(b.pizza.id),
    );
}

function PizzaMatch({ open, onClose }) {
  const { t, lang } = useT();
  const dispatch = useDispatch();
  const [answers, setAnswers] = useState([]);
  const [thinking, setThinking] = useState(false);
  const dialogRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  // reset every time it opens; close on Escape
  useEffect(() => {
    if (!open) return;
    setAnswers([]);
    setThinking(false);
    const onKey = (e) => e.key === "Escape" && closeRef.current();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    dialogRef.current?.querySelector("button[data-autofocus]")?.focus();
  }, [answers.length, thinking, open]);

  if (!open) return null;

  const step = answers.length;
  const done = step === QUESTIONS.length;

  function answer(optId) {
    const next = [...answers, optId];
    setAnswers(next);
    if (next.length === QUESTIONS.length) {
      setThinking(true);
      setTimeout(() => setThinking(false), 1100);
    }
  }

  let result = null;
  if (done && !thinking) {
    const ranked = rankPizzas(answers);
    const best = ranked[0];
    result = {
      best: best.pizza,
      match: Math.max(72, Math.min(99, 70 + Math.round(best.score * 2.5))),
      others: ranked.slice(1, 3).map((r) => r.pizza),
    };
  }

  function addBest() {
    dispatch(addItem(makeCartLine(result.best, "M")));
    toast(t("toast.added", { name: `${result.best.name} (${t("size.M")})` }));
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[1100] grid place-items-center bg-char-900/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="match-title"
        className="paper relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-cream-100 p-6 shadow-2xl md:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t("quiz.close")}
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-char-600 hover:bg-cream-200"
        >
          <X size={18} />
        </button>

        {!done && (
          <div key={step} className="animate-fade-up">
            <p className="font-hand text-2xl text-terra-500">
              {t("quiz.kicker")}
            </p>
            <div className="mb-5 mt-2 flex gap-1.5" aria-hidden>
              {QUESTIONS.map((q, i) => (
                <span
                  key={q.id}
                  className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-terra-500" : "bg-cream-300"}`}
                />
              ))}
            </div>
            <h2 id="match-title" className="h-display text-2xl md:text-3xl">
              {t(`quiz.q.${QUESTIONS[step].id}`)}
            </h2>
            <p className="mt-1 text-sm text-char-600">
              {t("quiz.progress", { n: step + 1, total: QUESTIONS.length })}
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {QUESTIONS[step].options.map((o, i) => (
                <button
                  key={o.id}
                  type="button"
                  data-autofocus={i === 0 ? "" : undefined}
                  onClick={() => answer(o.id)}
                  className="group flex items-center gap-3 rounded-2xl border-2 border-cream-300 bg-cream-50 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-terra-400 hover:shadow-rustic focus:outline-none focus-visible:border-terra-500 focus-visible:ring-4 focus-visible:ring-terra-400/20"
                >
                  <span
                    className="text-3xl transition-transform group-hover:scale-110"
                    aria-hidden
                  >
                    {o.emoji}
                  </span>
                  <span className="font-medium leading-snug">
                    {t(`quiz.a.${QUESTIONS[step].id}.${o.id}`)}
                  </span>
                </button>
              ))}
            </div>
            {step > 0 && (
              <button
                type="button"
                onClick={() => setAnswers(answers.slice(0, -1))}
                className="mt-5 text-sm text-char-600 hover:text-char-900"
              >
                &larr; {t("common.back")}
              </button>
            )}
          </div>
        )}

        {thinking && (
          <div
            className="flex flex-col items-center gap-4 py-16 text-center"
            aria-live="polite"
          >
            <PizzaSpinner size={64} />
            <p id="match-title" className="font-hand text-2xl text-char-700">
              {t("quiz.thinking")}
            </p>
          </div>
        )}

        {result && (
          <div className="animate-fade-up text-center" aria-live="polite">
            <p className="font-hand text-2xl text-terra-500">
              {t("quiz.resultKicker")}
            </p>
            <div className="relative mx-auto mt-4 h-44 w-44">
              <img
                src={result.best.image}
                alt={result.best.name}
                className="h-full w-full rounded-full object-cover shadow-xl ring-4 ring-cream-50"
              />
              <span className="absolute -right-3 top-2 rotate-12 rounded-full bg-char-900 px-3 py-1.5 font-serif text-lg font-bold text-crust-300 shadow-lg">
                {result.match}%
              </span>
            </div>
            <h2 id="match-title" className="h-display mt-5 text-3xl">
              {result.best.name}
            </h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-char-600 first-letter:uppercase">
              {ingredientList(result.best.ingredients, lang)}
            </p>
            <p className="mx-auto mt-3 max-w-sm font-hand text-xl text-olive-600">
              {t(`quiz.why.${answers[0]}`)}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button onClick={addBest} data-autofocus="">
                <ShoppingBag size={18} />{" "}
                {t("quiz.add", {
                  price: formatCurrency(priceFor(result.best, "M")),
                })}
              </Button>
              <Button variant="secondary" onClick={() => setAnswers([])}>
                <RotateCcw size={16} /> {t("quiz.again")}
              </Button>
            </div>

            <p className="label mt-8">{t("quiz.alsoLike")}</p>
            <div className="flex justify-center gap-4">
              {result.others.map((p) => (
                <Link
                  key={p.id}
                  to={`/menu#pizza-${p.id}`}
                  onClick={onClose}
                  className="group flex items-center gap-2 rounded-full bg-cream-50 py-1 pl-1 pr-4 text-sm font-medium shadow-sm hover:bg-white"
                >
                  <img
                    src={p.image}
                    alt=""
                    className="h-9 w-9 rounded-full object-cover"
                  />
                  {p.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PizzaMatch;
