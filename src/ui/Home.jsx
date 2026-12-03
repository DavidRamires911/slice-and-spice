import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowRight,
  Bike,
  Clock,
  Flame,
  MapPin,
  MapPinned,
  Phone,
  ShoppingBag,
  Sparkles,
  Wheat,
  Fish,
  Dices,
} from "lucide-react";
import { IMAGES, PIZZAS, getPizzaOfTheDay, priceFor } from "../data/menu";
import { OPENING_HOURS, RESTAURANT, isOpenNow } from "../data/restaurant";
import { ingredientList } from "../data/ingredients";
import { useT } from "../i18n/LanguageContext";
import { getFirstName } from "../features/user/userSlice";
import { formatCurrency } from "../utils/helpers";
import PizzaCanvas from "../features/builder/PizzaCanvas";
import Badges from "../features/menu/Badges";
import Button from "./Button";
import RestaurantMap from "./RestaurantMap";
import PizzaMatch from "../features/menu/PizzaMatch";

const SHOWCASE_PIZZA = {
  size: "L",
  dough: "sourdough",
  sauce: "tomato",
  cheese: "buffalo",
  toppings: ["prosciutto", "figs", "arugula", "honey"],
};

function Home() {
  const { t, lang } = useT();
  const firstName = useSelector(getFirstName);
  const [quizOpen, setQuizOpen] = useState(false);
  const open = isOpenNow();
  const special = getPizzaOfTheDay();
  const favourites = [
    special,
    ...PIZZAS.filter((p) => p.house && p.id !== special.id),
  ].slice(0, 3);

  const features = [
    { icon: Wheat, title: t("home.f1.title"), text: t("home.f1.text") },
    { icon: Flame, title: t("home.f2.title"), text: t("home.f2.text") },
    { icon: Fish, title: t("home.f3.title"), text: t("home.f3.text") },
    { icon: MapPinned, title: t("home.f4.title"), text: t("home.f4.text") },
  ];

  const steps = [
    { icon: ShoppingBag, title: t("home.s1.title"), text: t("home.s1.text") },
    { icon: MapPin, title: t("home.s2.title"), text: t("home.s2.text") },
    { icon: Bike, title: t("home.s3.title"), text: t("home.s3.text") },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-char-900">
        <img
          src={IMAGES.hero.replace("w=800", "w=1800")}
          alt=""
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-60"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-char-900 via-char-900/80 to-char-900/10" />
        <div className="mx-auto max-w-6xl px-6 py-24 md:py-36">
          <div className="max-w-2xl animate-fade-up text-cream-50">
            <span
              className={`mb-6 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
                open ? "bg-olive-500/90" : "bg-terra-600/90"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${open ? "animate-pulse bg-cream-50" : "bg-cream-200"}`}
              />
              {open
                ? t("home.openNow", { close: OPENING_HOURS.close })
                : t("home.closedNow", { open: OPENING_HOURS.open })}
            </span>
            <p className="font-hand text-3xl text-crust-300">
              {firstName
                ? t("home.welcomeBack", { name: firstName })
                : t("home.kicker")}
            </p>
            <h1 className="mt-2 font-serif text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
              {t("home.title1")}{" "}
              <em className="text-terra-400">{t("home.title2")}</em>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-cream-200/90">
              {t("home.subtitle")}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button to="/menu">
                {t("home.ctaMenu")} <ArrowRight size={18} />
              </Button>
              <Button to="/build" variant="light">
                <Sparkles size={18} /> {t("home.ctaBuild")}
              </Button>
            </div>
            <p className="mt-8 flex items-center gap-2 text-sm text-cream-300">
              <Clock size={16} /> {t("home.deliveryTime")}
            </p>
          </div>
        </div>

        <div className="absolute bottom-8 right-8 hidden rotate-6 rounded-xl border-2 border-dashed border-crust-300 bg-char-900/80 px-5 py-3 text-center text-cream-50 backdrop-blur lg:block">
          <p className="font-hand text-xl text-crust-300">
            {t("home.promoKicker")}
          </p>
          <p className="font-serif text-2xl font-bold tracking-wider">
            OLHAO10
          </p>
          <p className="text-xs text-cream-300">{t("home.promoText")}</p>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="text-center sm:text-left">
              <span className="mb-4 inline-grid h-14 w-14 place-items-center rounded-2xl bg-terra-50 text-terra-600 ring-1 ring-terra-100">
                <Icon size={26} />
              </span>
              <h3 className="font-serif text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-char-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Favourites */}
      <section className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-hand text-2xl text-terra-500">
              {t("home.favKicker")}
            </p>
            <h2 className="h-display text-4xl">{t("home.favTitle")}</h2>
          </div>
          <Link
            to="/menu"
            className="flex items-center gap-1 font-semibold text-terra-600 hover:text-terra-700"
          >
            {t("home.seeAll")} <ArrowRight size={16} />
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {favourites.map((p) => (
            <Link
              key={p.id}
              to={`/menu#pizza-${p.id}`}
              className="card group overflow-hidden transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={p.image}
                  alt={p.name}
                  loading="lazy"
                  className="photo h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <Badges pizza={p} className="absolute left-3 top-3" />
                {p.id === special.id && (
                  <span className="absolute right-3 top-3 rotate-3 rounded-md bg-terra-500 px-2.5 py-1 font-hand text-lg leading-none text-cream-50">
                    {t("menu.special")} −15%
                  </span>
                )}
              </div>
              <div className="p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="h-display text-xl">{p.name}</h3>
                  <span className="font-serif text-lg font-semibold text-terra-600">
                    {formatCurrency(priceFor(p, "M"))}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-char-600 first-letter:uppercase">
                  {ingredientList(p.ingredients, lang)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Pizza match quiz */}
      <section className="mx-auto max-w-6xl px-6 pt-14">
        <button
          type="button"
          onClick={() => setQuizOpen(true)}
          className="card group flex w-full flex-col items-center gap-5 border-2 border-dashed border-terra-300 bg-terra-50/60 p-6 text-center transition-colors hover:bg-terra-50 sm:flex-row sm:text-left"
        >
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-terra-500 text-cream-50 transition-transform group-hover:-rotate-12">
            <Dices size={30} />
          </span>
          <span className="flex-1">
            <span className="block font-hand text-2xl text-terra-600">
              {t("quiz.homeKicker")}
            </span>
            <span className="block font-serif text-2xl font-semibold">
              {t("quiz.homeTitle")}
            </span>
            <span className="block text-sm text-char-600">
              {t("quiz.homeText")}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-terra-600">
            {t("quiz.start")} <ArrowRight size={16} />
          </span>
        </button>
      </section>
      <PizzaMatch open={quizOpen} onClose={() => setQuizOpen(false)} />

      {/* Builder promo */}
      <section className="paper-dark mx-auto mt-16 max-w-6xl overflow-hidden bg-char-800 text-cream-50 shadow-rustic md:rounded-[2rem]">
        <div className="grid items-center gap-8 p-8 md:grid-cols-2 md:p-14">
          <div>
            <p className="font-hand text-3xl text-crust-300">
              {t("home.buildKicker")}
            </p>
            <h2 className="mt-1 font-serif text-4xl font-semibold leading-tight md:text-5xl">
              {t("home.buildTitle")}
            </h2>
            <p className="mt-4 text-cream-200/80">{t("home.buildText")}</p>
            <Button to="/build" className="mt-8">
              <Sparkles size={18} /> {t("home.ctaBuild")}
            </Button>
          </div>
          <div className="mx-auto w-full max-w-sm">
            <PizzaCanvas
              {...SHOWCASE_PIZZA}
              animate={false}
              className="w-full animate-[spin-slow_60s_linear_infinite] drop-shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-10 text-center">
          <p className="font-hand text-2xl text-terra-500">
            {t("home.howKicker")}
          </p>
          <h2 className="h-display text-4xl">{t("home.howTitle")}</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="card relative p-6">
              <span className="absolute -top-4 right-6 font-serif text-6xl font-bold text-cream-300">
                {i + 1}
              </span>
              <Icon size={28} className="relative text-terra-500" />
              <h3 className="relative mt-3 font-serif text-xl font-semibold">
                {title}
              </h3>
              <p className="relative mt-1 text-sm text-char-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Location */}
      <section className="mx-auto max-w-6xl px-6">
        <div className="card grid overflow-hidden md:grid-cols-[1fr_1.4fr]">
          <div className="space-y-4 p-8">
            <p className="font-hand text-2xl text-terra-500">
              {t("home.findKicker")}
            </p>
            <h2 className="h-display text-3xl">{t("home.findTitle")}</h2>
            <p className="text-sm text-char-600">{t("home.findText")}</p>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <MapPin size={16} className="text-terra-500" />{" "}
                {RESTAURANT.street}, {RESTAURANT.postcode} {RESTAURANT.city}
              </li>
              <li className="flex items-center gap-2">
                <Clock size={16} className="text-terra-500" />{" "}
                {t("footer.everyDay")} · {OPENING_HOURS.open}–
                {OPENING_HOURS.close}
              </li>
              <li className="flex items-center gap-2">
                <Phone size={16} className="text-terra-500" />{" "}
                {RESTAURANT.phone}
              </li>
            </ul>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${RESTAURANT.position.lat},${RESTAURANT.position.lng}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sm font-semibold text-terra-600 hover:underline"
            >
              {t("home.directions")} <ArrowRight size={15} />
            </a>
          </div>
          <div className="h-72 md:h-auto md:min-h-[340px]">
            <RestaurantMap />
          </div>
        </div>
      </section>
    </>
  );
}

export default Home;
