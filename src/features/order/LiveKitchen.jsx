import { useState } from "react";
import { configForItem } from "../../data/builder";
import { ingredientLabel } from "../../data/ingredients";
import { useT } from "../../i18n/LanguageContext";
import { formatTime } from "../../utils/helpers";
import PizzaCanvas from "../builder/PizzaCanvas";
import PizzaThumb from "../../ui/PizzaThumb";
import { getPhaseDurations } from "./tracking";

// "Live kitchen": an illustrated camera that follows the customer's own pizza
// through every stage of the order. Everything is derived from the tracking state.
function LiveKitchen({ order, state, now }) {
  const { t, lang } = useT();
  const [index, setIndex] = useState(0);
  const item = order.cart[Math.min(index, order.cart.length - 1)];
  const pizza = configForItem(item);
  const { status, stepProgress } = state;
  const showPicker =
    order.cart.length > 1 &&
    ["preparing", "baking", "delivered"].includes(status);

  return (
    <div className="card overflow-hidden p-0">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-char-900 sm:aspect-[16/10]">
        {status === "received" && <TicketScene order={order} />}
        {status === "preparing" && (
          <PrepScene pizza={pizza} progress={stepProgress} />
        )}
        {status === "baking" && (
          <OvenScene
            pizza={pizza}
            progress={stepProgress}
            order={order}
            now={now}
          />
        )}
        {status === "delivering" && (
          <BoxScene order={order} progress={stepProgress} />
        )}
        {status === "delivered" && <DeliveredScene pizza={pizza} />}

        {/* camera overlay */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-3 font-mono text-[11px] uppercase tracking-widest text-cream-50/90">
          <span className="flex items-center gap-2 rounded bg-char-900/60 px-2 py-1 backdrop-blur-sm">
            <span
              className={`h-2 w-2 rounded-full ${status === "delivered" ? "bg-olive-400" : "animate-pulse bg-red-500"}`}
            />
            {status === "delivered" ? t("kitchen.done") : t("kitchen.live")}
          </span>
          <span className="rounded bg-char-900/60 px-2 py-1 backdrop-blur-sm">
            {t(`kitchen.cam.${status}`)} · {formatTime(now)}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-300 bg-cream-50 px-4 py-3">
        <p className="font-serif text-lg font-semibold">
          {t("kitchen.title")}{" "}
          <span className="font-hand text-xl font-normal text-terra-600">
            {caption(t, lang, status, stepProgress, pizza)}
          </span>
        </p>
        {showPicker && (
          <div
            className="flex items-center gap-1.5"
            role="group"
            aria-label={t("kitchen.watching")}
          >
            {order.cart.map((line, i) => (
              <button
                key={line.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-pressed={i === index}
                title={line.name}
                className={`rounded-full p-0.5 transition-all ${i === index ? "ring-2 ring-terra-500" : "opacity-60 hover:opacity-100"}`}
              >
                <PizzaThumb item={line} className="h-8 w-8" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// What the pizzaiolo is doing right now, as a short handwritten caption.
function caption(t, lang, status, p, pizza) {
  if (status === "preparing") {
    const step = prepStep(pizza, p);
    if (step.topping)
      return t("kitchen.step.topping", {
        name: ingredientLabel(step.topping, lang),
      });
    return t(`kitchen.step.${step.key}`);
  }
  return t(`kitchen.caption.${status}`);
}

// Assembly order on the bench: stretch → sauce → cheese → toppings one by one → ready.
function prepStep(pizza, p) {
  const n = pizza.toppings.length;
  if (p < 0.12)
    return { key: "stretch", shown: 0, sauce: false, cheese: false };
  if (p < 0.27) return { key: "sauce", shown: 0, sauce: true, cheese: false };
  if (p < 0.42) return { key: "cheese", shown: 0, sauce: true, cheese: true };
  if (p >= 0.92 || n === 0)
    return { key: "ready", shown: n, sauce: true, cheese: true };
  const shown = Math.min(n, Math.floor(((p - 0.42) / 0.5) * n) + 1);
  return {
    key: "topping",
    topping: pizza.toppings[shown - 1],
    shown,
    sauce: true,
    cheese: true,
  };
}

/* ------------------------------------------------------------------ scenes */

function TicketScene({ order }) {
  const { t } = useT();
  return (
    <div className="paper-dark absolute inset-0 bg-gradient-to-b from-char-700 to-char-900">
      {/* steel ticket rail */}
      {/* other customers' tickets, out of focus */}
      {[
        { left: "9%", rot: -4, h: "46%" },
        { left: "74%", rot: 3, h: "38%" },
      ].map((tk) => (
        <div
          key={tk.left}
          className="absolute top-[18%] w-[17%] origin-top bg-[#FFFDF6] opacity-40 blur-[1.5px]"
          style={{
            left: tk.left,
            height: tk.h,
            transform: `rotate(${tk.rot}deg)`,
          }}
          aria-hidden
        >
          {[18, 30, 42, 54].map((y) => (
            <span
              key={y}
              className="absolute left-[14%] h-[3%] w-[64%] rounded bg-char-600/40"
              style={{ top: `${y}%` }}
            />
          ))}
        </div>
      ))}
      {/* stainless counter */}
      <div className="absolute inset-x-0 bottom-0 h-[16%] border-t-4 border-[#a39b90] bg-gradient-to-b from-[#8d867d] to-[#5f5952]" />
      <div className="absolute inset-x-6 top-[18%] h-3 rounded-full bg-gradient-to-b from-[#d9d4cc] to-[#7d766d] shadow-lg" />
      <div className="absolute left-1/2 top-[18%] w-[min(62%,280px)] origin-top -translate-x-1/2 animate-swing">
        <div className="mx-auto -mb-1 h-4 w-10 rounded-sm bg-[#b5aea4] shadow" />
        <div className="ticket-edge bg-[#FFFDF6] px-5 pb-6 pt-4 text-char-900 shadow-2xl">
          <div className="flex items-baseline justify-between border-b border-dashed border-char-600/40 pb-2">
            <span className="font-mono text-xs uppercase tracking-widest">
              {t("kitchen.ticket")}
            </span>
            <span className="font-mono text-sm font-bold">#{order.id}</span>
          </div>
          <ul className="mt-2 space-y-0.5 font-hand text-2xl leading-tight">
            {order.cart.slice(0, 5).map((line) => (
              <li key={line.id}>
                {line.quantity}× {line.name}{" "}
                <span className="text-lg text-char-600">({line.size})</span>
              </li>
            ))}
            {order.cart.length > 5 && (
              <li className="text-lg text-char-600">
                +{order.cart.length - 5}…
              </li>
            )}
          </ul>
          {order.boxNote && (
            <p className="mt-2 border-t border-dashed border-char-600/40 pt-2 font-hand text-lg text-terra-700">
              ✎ “{order.boxNote}”
            </p>
          )}
          <p className="mt-2 font-mono text-[11px] text-char-600">
            {formatTime(order.createdAt)}
          </p>
          {order.priority && (
            <span className="absolute bottom-7 right-4 -rotate-6 rounded border-2 border-terra-600 px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-widest text-terra-600">
              {t("track.priority")}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function PrepScene({ pizza, progress }) {
  const step = prepStep(pizza, progress);
  // the dough grows a little while it is being stretched
  const stretch = Math.min(1, 0.72 + (progress / 0.12) * 0.28);

  return (
    <div className="absolute inset-0 bg-[#d8c2a0]">
      {/* floured marble bench */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,.55),transparent_45%),radial-gradient(circle_at_75%_80%,rgba(255,255,255,.45),transparent_40%)]" />
      <div className="paper absolute inset-0 opacity-70" />
      <div
        className="absolute left-1/2 top-1/2 aspect-square w-[min(70%,330px)] -translate-x-1/2 -translate-y-1/2 transition-transform duration-700"
        style={{ transform: `translate(-50%,-50%) scale(${stretch})` }}
      >
        <PizzaCanvas
          {...pizza}
          size="L"
          sauce={step.sauce ? pizza.sauce : "none"}
          cheese={step.cheese ? pizza.cheese : "none"}
          toppings={pizza.toppings.slice(0, step.shown)}
          className="h-full w-full drop-shadow-2xl"
        />
      </div>
      {/* basil pot and flour dust for atmosphere */}
      <span
        className="absolute bottom-[8%] left-[6%] text-4xl drop-shadow sm:text-5xl"
        aria-hidden
      >
        🌿
      </span>
      <span
        className="absolute right-[7%] top-[16%] text-3xl opacity-80 sm:text-4xl"
        aria-hidden
      >
        🧄
      </span>
    </div>
  );
}

function OvenScene({ pizza, progress, order, now }) {
  const { t } = useT();
  const bakeMs = getPhaseDurations(order).baking;
  const secondsLeft = Math.max(0, Math.ceil(((1 - progress) * bakeMs) / 1000));
  const temp = 445 + Math.round(Math.sin(now / 1400) * 9);

  return (
    <div className="absolute inset-0">
      <svg
        viewBox="0 0 400 250"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        <defs>
          <pattern
            id="oven-bricks"
            width="36"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <rect width="36" height="18" fill="#7A3B22" />
            <path
              d="M0 .5H36M0 9.5H36M18 0V9M0 9V18M36 9V18"
              stroke="#3B1A0D"
              strokeWidth="1.4"
            />
          </pattern>
          <radialGradient id="oven-glow" cx="50%" cy="95%" r="85%">
            <stop offset="0" stopColor="#FFD27A" />
            <stop offset=".35" stopColor="#F08A2C" />
            <stop offset=".7" stopColor="#9E3512" />
            <stop offset="1" stopColor="#2A0E05" />
          </radialGradient>
          <linearGradient id="oven-shade" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity=".55" />
            <stop offset="1" stopColor="#000" stopOpacity=".1" />
          </linearGradient>
        </defs>

        <rect width="400" height="250" fill="#1C1814" />
        {/* dome */}
        <path
          d="M20 250V130Q20 18 200 18T380 130V250Z"
          fill="url(#oven-bricks)"
        />
        <path
          d="M20 250V130Q20 18 200 18T380 130V250Z"
          fill="url(#oven-shade)"
        />
        {/* mouth */}
        <path
          d="M88 222V150Q88 78 200 78T312 150V222Z"
          fill="url(#oven-glow)"
        />
        {/* arch bricks */}
        <path
          d="M80 222V150Q80 70 200 70T320 150V222"
          fill="none"
          stroke="#B0603A"
          strokeWidth="14"
          strokeDasharray="11 3"
        />

        {/* logs + flames at the back left */}
        <g transform="translate(118 214)">
          <rect
            x="-26"
            y="-6"
            width="56"
            height="10"
            rx="5"
            fill="#4A2412"
            transform="rotate(-8)"
          />
          <rect
            x="-18"
            y="-12"
            width="50"
            height="10"
            rx="5"
            fill="#5C2E16"
            transform="rotate(10)"
          />
          {[0, 1, 2, 3].map((k) => (
            <path
              key={k}
              className="oven-flame"
              style={{ animationDelay: `${k * 0.17}s` }}
              transform={`translate(${-14 + k * 11} -6) scale(${1 - k * 0.12})`}
              d="M0 0C-13-9-11-34 0-58C3-38 17-27 12-8 10-2 6 0 0 0Z"
              fill={k % 2 ? "#FFB43B" : "#FF7A1F"}
            />
          ))}
          <path
            className="oven-flame"
            style={{ animationDelay: ".3s" }}
            transform="translate(2 -6) scale(.55)"
            d="M0 0C-13-9-11-34 0-58C3-38 17-27 12-8 10-2 6 0 0 0Z"
            fill="#FFF0B3"
          />
        </g>
        {/* oven floor */}
        <ellipse
          cx="200"
          cy="220"
          rx="110"
          ry="9"
          fill="#3A1A0B"
          opacity=".7"
        />
        {/* front sill */}
        <rect x="0" y="222" width="400" height="28" fill="#3B2215" />
        <rect x="0" y="222" width="400" height="3" fill="#6B3E26" />
      </svg>

      {/* the pizza, lying on the oven floor */}
      <div className="absolute bottom-[12%] left-1/2 aspect-square w-[38%] max-w-[260px] origin-bottom -translate-x-1/2 [transform:translateX(-50%)_perspective(700px)_rotateX(64deg)]">
        <PizzaCanvas
          {...pizza}
          size="L"
          board={false}
          animate={false}
          bake={progress}
          className="h-full w-full"
        />
      </div>
      {/* fire light flickering over everything */}
      <div className="oven-light pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_85%,rgba(255,150,40,.35),transparent_60%)] mix-blend-screen" />

      <div className="absolute bottom-3 right-3 rounded-lg bg-char-900/75 px-3 py-1.5 text-right font-mono text-cream-50 backdrop-blur-sm">
        <p className="text-lg font-bold leading-none text-crust-300">
          {temp}°C
        </p>
        <p className="text-[11px] uppercase tracking-wider text-cream-200">
          {t("kitchen.ovenOut", { sec: secondsLeft })}
        </p>
      </div>
    </div>
  );
}

function BoxScene({ order, progress }) {
  const { t } = useT();
  const boxes = order.cart.reduce((n, line) => n + line.quantity, 0);
  const firstName = order.driver?.name?.split(" ")[0] ?? "";

  return (
    <div className="absolute inset-0 bg-gradient-to-b from-[#8fb8c9] via-[#cfe0d8] to-[#e9dcc0]">
      {/* Olhão skyline: cubist rooftops */}
      <svg
        viewBox="0 0 400 120"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-[22%] h-[35%] w-full"
        aria-hidden
      >
        <path
          d="M0 120V70h30v-15h25v15h20V50h35v20h15V60h30v-12h22v22h25V55h30v15h18V45h30v25h20V62h28v-9h22v67Z"
          fill="#F4EDE0"
          stroke="#cbbfa9"
        />
        <rect
          x="150"
          y="30"
          width="10"
          height="20"
          fill="#F4EDE0"
          stroke="#cbbfa9"
        />
        <path d="M0 120V96h400v24Z" fill="#E7DCC8" />
      </svg>
      {/* road */}
      <div className="absolute inset-x-0 bottom-0 h-[22%] bg-[#5a524a]">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-[repeating-linear-gradient(90deg,#f4edd8_0_22px,transparent_22px_40px)]" />
      </div>
      {/* the driver, moving with the real progress */}
      <div
        className="absolute bottom-[12%] -translate-x-1/2 text-4xl transition-[left] duration-1000 ease-linear sm:text-5xl"
        style={{ left: `${8 + progress * 84}%` }}
        aria-hidden
      >
        <span className="inline-block animate-bob">🛵</span>
      </div>

      {/* pizza box lid with the handwritten note */}
      <div className="absolute left-1/2 top-[13%] w-[min(54%,250px)] -translate-x-1/2 -rotate-3">
        <PizzaBox
          note={order.boxNote || t("kitchen.boxDefault")}
          id={order.id}
        />
        {boxes > 1 && (
          <span className="absolute -right-3 -top-3 grid h-10 w-10 rotate-12 place-items-center rounded-full bg-terra-500 font-bold text-cream-50 shadow-lg">
            ×{boxes}
          </span>
        )}
      </div>
      <p className="absolute bottom-[25%] left-3 rounded bg-char-900/60 px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-cream-50">
        {t("kitchen.bag", { name: firstName })}
      </p>
    </div>
  );
}

// Kraft box lid with a round stamp and a handwritten message.
export function PizzaBox({ note, id, className = "" }) {
  return (
    <div
      className={`relative aspect-square w-full rounded-md bg-[#C9A170] shadow-2xl ${className}`}
      style={{ containerType: "inline-size" }}
    >
      <div className="paper absolute inset-0 rounded-md opacity-90" />
      <div className="absolute inset-[6%] rounded-sm border border-[#8E6A3E]/40" />
      <svg
        viewBox="0 0 100 100"
        className="absolute left-[8%] top-[8%] w-[34%] text-[#7E2A14] opacity-80"
        aria-hidden
      >
        <defs>
          <path
            id="stamp-circle"
            d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0"
          />
        </defs>
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        />
        <circle
          cx="50"
          cy="50"
          r="27"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <text
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="1.6"
          fill="currentColor"
          fontFamily="DM Sans, sans-serif"
        >
          <textPath href="#stamp-circle">
            SLICE & SPICE · OLHÃO · FORNO A LENHA ·
          </textPath>
        </text>
        <text
          x="50"
          y="57"
          textAnchor="middle"
          fontSize="20"
          fill="currentColor"
        >
          🍕
        </text>
      </svg>
      <p
        className="absolute inset-x-[10%] top-[46%] -rotate-6 break-words text-center font-hand leading-[1.05] text-[#2A1C10]"
        style={{ fontSize: note.length > 24 ? "9.5cqw" : "12cqw" }}
      >
        {note}
      </p>
      {id && (
        <p
          className="absolute bottom-[8%] right-[9%] font-mono font-bold text-[#5c3d1f]/70"
          style={{ fontSize: "5cqw" }}
        >
          #{id}
        </p>
      )}
    </div>
  );
}

function DeliveredScene({ pizza }) {
  return (
    <div className="absolute inset-0 bg-[#6b4a2e]">
      {/* wooden table */}
      <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,.08)_0_2px,transparent_2px_38px)]" />
      <div className="absolute left-1/2 top-1/2 aspect-square w-[min(60%,300px)] -translate-x-1/2 -translate-y-[44%]">
        {/* open lid behind */}
        <div className="absolute inset-x-0 bottom-full h-[55%] origin-bottom rounded-t-md bg-[#B58C5C] shadow-inner [transform:perspective(700px)_rotateX(38deg)]" />
        <div className="relative h-full w-full rounded-md bg-[#C9A170] p-[5%] shadow-2xl">
          <div className="h-full w-full rounded-sm bg-[#E9D7B5] p-[3%]">
            <PizzaCanvas
              {...pizza}
              size="L"
              board={false}
              animate={false}
              bake={1}
              className="h-full w-full"
            />
          </div>
        </div>
        {/* steam */}
        {[0, 1, 2].map((k) => (
          <svg
            key={k}
            viewBox="0 0 20 60"
            className="steam absolute w-[9%]"
            style={{
              left: `${30 + k * 18}%`,
              top: "-12%",
              animationDelay: `${k * 0.7}s`,
            }}
            aria-hidden
          >
            <path
              d="M10 58C2 46 18 36 10 24S18 8 10 2"
              fill="none"
              stroke="#fff"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        ))}
      </div>
    </div>
  );
}

export default LiveKitchen;
