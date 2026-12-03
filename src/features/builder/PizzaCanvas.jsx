import { memo, useId } from "react";
import {
  CHEESE_BY_ID,
  DOUGH_BY_ID,
  SAUCE_BY_ID,
  SIZE_BY_ID,
  TOPPING_BY_ID,
} from "../../data/builder";
import { seededRandom } from "../../utils/helpers";

const C = 150; // centre of the 300x300 viewBox
const PIZZA_R = 130;

// How many pieces of each topping, and how far apart they try to stay.
const LAYOUT = {
  pepperoni: [10, 30],
  spicy_salami: [10, 30],
  chourico: [11, 28],
  prosciutto: [6, 46],
  ham: [11, 26],
  bacon: [10, 26],
  chicken: [12, 24],
  tuna: [12, 24],
  mushrooms: [10, 28],
  peppers: [12, 24],
  red_onion: [9, 30],
  olives: [12, 22],
  cherry_tomato: [8, 32],
  spinach: [9, 30],
  arugula: [14, 20],
  corn: [34, 9],
  artichoke: [8, 32],
  chili: [14, 18],
  pineapple: [11, 26],
  figs: [7, 34],
  basil: [7, 34],
  gorgonzola: [10, 26],
  goat_cheese: [9, 28],
  parmesan: [12, 22],
  pine_nuts: [26, 11],
  oregano: [70, 0],
};

// Scatter up to n points inside radius r, keeping them at least minDist apart
// (so pieces of the same topping don't pile up). Same seed -> same layout.
function scatter(seed, n, r, minDist = 0) {
  const rand = seededRandom(seed);
  const pts = [];
  for (let i = 0, tries = 0; pts.length < n && tries < n * 40; tries++) {
    const rr = Math.sqrt(rand()) * r;
    const a = rand() * Math.PI * 2;
    const p = {
      x: C + rr * Math.cos(a),
      y: C + rr * Math.sin(a),
      rot: rand() * 360,
      i,
      v: rand(),
    };
    if (
      minDist &&
      pts.some((q) => (q.x - p.x) ** 2 + (q.y - p.y) ** 2 < minDist * minDist)
    )
      continue;
    pts.push(p);
    i++;
  }
  return pts;
}

// An irregular rounded blob, for chunks of chicken, tuna, cheese crumbs…
function blobPath(size, v) {
  const rand = seededRandom(`blob${v}`);
  const n = 7;
  const pts = Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2;
    const r = size * (0.72 + rand() * 0.45);
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  let d = "";
  pts.forEach((p, k) => {
    const next = pts[(k + 1) % n];
    const mid = [(p[0] + next[0]) / 2, (p[1] + next[1]) / 2];
    d += k === 0 ? `M${mid[0].toFixed(1)},${mid[1].toFixed(1)}` : "";
    d += ` Q${next[0].toFixed(1)},${next[1].toFixed(1)} ${((next[0] + pts[(k + 2) % n][0]) / 2).toFixed(1)},${((next[1] + pts[(k + 2) % n][1]) / 2).toFixed(1)}`;
  });
  return d + "Z";
}

function Piece({ id, shape, color, accent, p }) {
  const { i, v } = p;
  switch (shape) {
    case "disc": // cured meats: cupped rim, fat specks, a little shine
      return (
        <g>
          <circle r="11.5" fill={color} />
          <circle
            r="10.2"
            fill="none"
            stroke="#000"
            strokeOpacity=".22"
            strokeWidth="2.4"
          />
          {[
            [-4, -3, 1.6],
            [3.5, 1.5, 1.3],
            [-1, 5, 1.1],
            [4, -4.5, 1],
            [-5.5, 2.5, 0.9],
          ].map(([x, y, r]) => (
            <circle
              key={`${x}${y}`}
              cx={x}
              cy={y}
              r={r}
              fill={accent}
              opacity=".6"
            />
          ))}
          <path
            d="M-7,-6 A9,9 0 0 1 3,-9"
            fill="none"
            stroke="#fff"
            strokeOpacity=".28"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      );
    case "ribbon": // prosciutto: a loose fold with its fat edge
      return (
        <g strokeLinecap="round" fill="none">
          <path
            d="M-20,2 C-13,-10 -6,10 1,-1 S14,-10 20,1"
            stroke={color}
            strokeWidth="10"
            opacity=".95"
          />
          <path
            d="M-20,-3 C-13,-15 -6,5 1,-6 S14,-15 20,-4"
            stroke={accent}
            strokeWidth="2.6"
            opacity=".85"
          />
          <path
            d="M-12,1 C-8,-4 -4,4 0,-1"
            stroke="#fff"
            strokeOpacity=".22"
            strokeWidth="1.5"
          />
        </g>
      );
    case "square":
      if (id === "pineapple")
        return (
          <g>
            <path
              d="M-8,5 L8,5 L4,-6 L-4,-6Z"
              fill={color}
              stroke={accent}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M-4,1 L4,1 M-2,-3 L2,-3" stroke={accent} strokeWidth="1" />
          </g>
        );
      return (
        <g>
          <path
            d="M-7,-6 Q0,-8 7,-5 Q8,0 6,6 Q0,8 -6,7 Q-8,0 -7,-6Z"
            fill={color}
          />
          <path
            d="M-5,-4 Q0,-5.5 5,-3.5"
            fill="none"
            stroke={accent}
            strokeWidth="1.4"
            opacity=".8"
          />
        </g>
      );
    case "strip":
      if (id === "bacon")
        return (
          <g fill="none" strokeLinecap="round">
            <path
              d="M-12,0 Q-6,-4 0,0 T12,0"
              stroke={color}
              strokeWidth="6.5"
            />
            <path
              d="M-12,1.5 Q-6,-2.5 0,1.5 T12,1.5"
              stroke={accent}
              strokeWidth="1.8"
            />
          </g>
        );
      // pepper strips, alternating red and green
      return (
        <g fill="none" strokeLinecap="round">
          <path
            d="M-11,4 Q0,-8 11,4"
            stroke={i % 2 ? accent : color}
            strokeWidth="4.5"
          />
          <path
            d="M-8,2 Q0,-6 8,2"
            stroke="#fff"
            strokeOpacity=".25"
            strokeWidth="1"
          />
        </g>
      );
    case "blob": {
      const d = blobPath(id === "artichoke" ? 9 : 7.5, `${id}${i}`);
      return (
        <g>
          <path d={d} fill={color} />
          {id === "gorgonzola" ? (
            <>
              <circle cx="-2" cy="-1" r="1.3" fill={accent} opacity=".8" />
              <circle cx="2.5" cy="2" r="1" fill={accent} opacity=".8" />
              <circle cx="1" cy="-3" r=".8" fill={accent} opacity=".7" />
            </>
          ) : id === "artichoke" ? (
            <path
              d="M-6,3 Q0,-8 6,3 M-3,5 Q0,-3 3,5"
              fill="none"
              stroke={accent}
              strokeWidth="1.3"
            />
          ) : (
            <path
              d={blobPath(3.5, `${id}h${i}`)}
              fill={accent}
              opacity=".5"
              transform="translate(-1.5 -1.5)"
            />
          )}
        </g>
      );
    }
    case "mushroom": // a sliced button mushroom
      return (
        <g>
          <path
            d="M-10,1 Q-10,-10 0,-10 Q10,-10 10,1 Q6,2.5 3.5,1.5 L3.5,8 Q0,9.5 -3.5,8 L-3.5,1.5 Q-6,2.5 -10,1Z"
            fill={color}
            stroke={accent}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M-7,-1 Q0,-7 7,-1"
            fill="none"
            stroke={accent}
            strokeWidth=".9"
            opacity=".6"
          />
        </g>
      );
    case "ring": // red onion: thin translucent half rings
      return (
        <g fill="none" strokeLinecap="round">
          <path
            d="M-9,3 A9.5,9.5 0 1 1 9,3"
            stroke={color}
            strokeWidth="2.4"
            opacity=".9"
          />
          <path
            d="M-5.5,2 A6,6 0 1 1 5.5,2"
            stroke={accent}
            strokeWidth="1.6"
            opacity=".8"
          />
        </g>
      );
    case "olive":
      return (
        <g>
          <circle r="4.8" fill="none" stroke={color} strokeWidth="3.8" />
          <path
            d="M-3.5,-2.5 A4.5,4.5 0 0 1 0,-4.6"
            fill="none"
            stroke="#fff"
            strokeOpacity=".35"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>
      );
    case "half": // cherry tomato / fig halves
      return (
        <g>
          <circle r="9" fill={color} />
          <circle r="6.6" fill={accent} opacity=".8" />
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx={3.4 * Math.cos((deg * Math.PI) / 180)}
              cy={3.4 * Math.sin((deg * Math.PI) / 180)}
              rx="1.2"
              ry=".8"
              fill={id === "figs" ? "#5a1f33" : "#F8E6B0"}
              transform={`rotate(${deg} ${3.4 * Math.cos((deg * Math.PI) / 180)} ${3.4 * Math.sin((deg * Math.PI) / 180)})`}
            />
          ))}
          <path
            d="M-6,-5 A8,8 0 0 1 0,-8"
            fill="none"
            stroke="#fff"
            strokeOpacity=".4"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </g>
      );
    case "leaf":
      if (id === "arugula")
        return (
          <path
            d="M-14,0 L-10,-3 L-8,-1 L-4,-5 L-2,-2 L2,-5.5 L4,-1.5 L8,-4 L14,0 L8,3 L4,1.5 L2,5 L-2,2 L-4,5 L-8,1.5 L-10,3Z"
            fill={i % 3 ? color : accent}
            strokeLinejoin="round"
          />
        );
      return (
        <g>
          <path d="M-13,0 C-7,-10 7,-10 13,0 C7,10 -7,10 -13,0Z" fill={color} />
          <path d="M-13,0 C-7,-10 7,-10 13,0Z" fill={accent} opacity=".35" />
          <path
            d="M-11,0 L11,0 M-4,0 L-1,-4 M2,0 L5,-4 M-4,0 L-1,4 M2,0 L5,4"
            stroke="#1d3d14"
            strokeOpacity=".35"
            strokeWidth=".8"
            fill="none"
          />
        </g>
      );
    case "dots":
      if (id === "oregano")
        return (
          <circle
            r={0.9 + v * 0.8}
            fill={i % 3 ? color : accent}
            opacity=".85"
          />
        );
      if (id === "pine_nuts")
        return (
          <ellipse
            rx="3.2"
            ry="1.7"
            fill={color}
            stroke={accent}
            strokeWidth=".6"
          />
        );
      return (
        <rect
          x="-2.3"
          y="-2"
          width="4.6"
          height="4"
          rx="1.6"
          fill={i % 4 ? color : accent}
        />
      );
    case "sliver": // chili rings with seeds
      return (
        <g>
          <circle r="3.8" fill="none" stroke={color} strokeWidth="2" />
          <circle cx=".6" cy="-.4" r=".7" fill="#F6E2A8" />
          <circle cx="-.8" cy=".7" r=".6" fill="#F6E2A8" />
        </g>
      );
    case "shaving":
      return (
        <path
          d="M-8,-2 Q-1,-6 8,-4 Q6,2 7,4 Q-1,5 -7,3Z"
          fill={color}
          stroke={accent}
          strokeWidth=".8"
          opacity=".95"
        />
      );
    default:
      return null;
  }
}

// Honey: a few thin glossy streams. Truffle oil: little glossy pools.
function Drizzle({ id, color, r }) {
  const rand = seededRandom(id);
  if (id === "truffle")
    return (
      <g>
        {scatter(id, 16, r - 10, 20).map((p) => (
          <ellipse
            key={p.i}
            cx={p.x}
            cy={p.y}
            rx={4 + p.v * 5}
            ry={2.5 + p.v * 3}
            transform={`rotate(${p.rot} ${p.x} ${p.y})`}
            fill={color}
            opacity=".32"
          />
        ))}
      </g>
    );
  // 4 streams, each a smooth curve through random points inside the pizza
  const streams = Array.from({ length: 4 }, () => {
    const pts = Array.from({ length: 5 }, () => {
      const rr = Math.sqrt(rand()) * r * 0.85;
      const t = rand() * Math.PI * 2;
      return [C + rr * Math.cos(t), C + rr * Math.sin(t)];
    }).sort((p, q) => p[0] - q[0]);
    const f = (n) => n.toFixed(1);
    let path = `M${f(pts[0][0])},${f(pts[0][1])}`;
    for (let k = 1; k < pts.length; k++) {
      const [x0, y0] = pts[k - 1];
      const [x1, y1] = pts[k];
      const wob = (rand() - 0.5) * 30;
      path += ` C${f(x0 + (x1 - x0) / 3)},${f(y0 + wob)} ${f(x1 - (x1 - x0) / 3)},${f(y1 - wob)} ${f(x1)},${f(y1)}`;
    }
    return path;
  });
  return (
    <g fill="none" strokeLinecap="round">
      {streams.map((path, k) => (
        <g key={k}>
          <path
            d={path}
            stroke={color}
            strokeWidth={1.6 + (k % 2) * 0.9}
            opacity=".85"
          />
          <path
            d={path}
            stroke="#fff"
            strokeWidth=".7"
            opacity=".4"
            transform="translate(-.5 -.7)"
          />
        </g>
      ))}
    </g>
  );
}

// bake (0..1): how long it has been in the oven. Browns the cheese and blisters the crust.
function PizzaCanvas({
  size = "L",
  dough,
  sauce,
  cheese,
  toppings = [],
  className = "",
  animate = true,
  bake = 0,
  board = true,
  style,
}) {
  const uid = useId().replace(/:/g, "");
  const d = DOUGH_BY_ID[dough];
  const s = SAUCE_BY_ID[sauce];
  const ch = CHEESE_BY_ID[cheese];
  const scale = SIZE_BY_ID[size]?.scale ?? 1;
  const inner = PIZZA_R - d.rim;
  const innerPct = inner / PIZZA_R;
  const puffPct = Math.min((inner + d.rim * 0.45) / PIZZA_R, 0.955);
  const anim = animate ? "topping-group" : "";
  const cheesePts = scatter(
    `cheese-${cheese}`,
    cheese === "vegan" ? 26 : 20,
    inner - 14,
    18,
  );

  return (
    <svg
      viewBox="0 0 300 300"
      className={className}
      style={style}
      role="img"
      aria-label="Pizza preview"
    >
      <defs>
        <radialGradient id={`wood-${uid}`} cx="40%" cy="35%" r="75%">
          <stop offset="0" stopColor="#B07B45" />
          <stop offset="1" stopColor="#6E4422" />
        </radialGradient>
        {/* crust: pale where it meets the sauce, puffed and golden, darker at the very edge */}
        <radialGradient id={`rim-${uid}`}>
          <stop
            offset={innerPct - 0.02}
            stopColor="#5A320C"
            stopOpacity=".25"
          />
          <stop
            offset={innerPct + 0.01}
            stopColor="#FFF4D6"
            stopOpacity=".15"
          />
          <stop offset={puffPct} stopColor="#FFF1CC" stopOpacity=".38" />
          <stop offset=".975" stopColor="#7A4514" stopOpacity=".3" />
          <stop offset="1" stopColor="#4A260A" stopOpacity=".65" />
        </radialGradient>
        <radialGradient id={`sauce-edge-${uid}`}>
          <stop offset=".75" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#3a0d02" stopOpacity=".35" />
        </radialGradient>
        <radialGradient id={`bake-${uid}`}>
          <stop offset="0" stopColor="#B8742A" stopOpacity=".05" />
          <stop offset=".6" stopColor="#A8641F" stopOpacity=".28" />
          <stop offset=".85" stopColor="#7A3E10" stopOpacity=".45" />
          <stop offset="1" stopColor="#4A230A" stopOpacity=".6" />
        </radialGradient>
        <radialGradient id={`buffalo-${uid}`} cx="40%" cy="38%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset=".7" stopColor="#FBF6E6" />
          <stop offset="1" stopColor="#E9DDBE" />
        </radialGradient>
        <filter id={`wobble-${uid}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".035"
            numOctaves="2"
            seed="4"
          />
          <feDisplacementMap in="SourceGraphic" scale="9" />
        </filter>
        {/* blotchy texture for the sauce */}
        <filter id={`mottle-${uid}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".09"
            numOctaves="2"
            seed="11"
            result="n"
          />
          <feColorMatrix
            in="n"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.35"
            result="a"
          />
          <feComposite in="SourceGraphic" in2="a" operator="in" />
        </filter>
        {/* melts neighbouring cheese pieces into one gooey layer */}
        <filter id={`goo-${uid}`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b" />
          <feColorMatrix
            in="b"
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"
          />
        </filter>
        <filter id={`drop-${uid}`} x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow
            dx="0"
            dy="1.3"
            stdDeviation="1"
            floodColor="#3a1a05"
            floodOpacity=".42"
          />
        </filter>
        <filter
          id={`shadow-${uid}`}
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
        >
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <clipPath id={`board-${uid}`}>
          <circle cx={C} cy={C} r="148" />
        </clipPath>
        <clipPath id={`inner-${uid}`}>
          <circle cx={C} cy={C} r={inner} />
        </clipPath>
      </defs>

      {/* wooden board */}
      {board && (
        <>
          <circle cx={C} cy={C} r="148" fill={`url(#wood-${uid})`} />
          <g
            clipPath={`url(#board-${uid})`}
            stroke="#3E230D"
            strokeOpacity=".18"
            fill="none"
          >
            {[-110, -70, -38, -8, 26, 58, 96, 128].map((y, k) => (
              <path
                key={y}
                d={`M0,${C + y} C80,${C + y - 10 - k} 200,${C + y + 12} 300,${C + y - 4}`}
                strokeWidth={k % 2 ? 1 : 1.8}
              />
            ))}
          </g>
          <circle
            cx={C}
            cy={C}
            r="147"
            fill="none"
            stroke="#3E230D"
            strokeOpacity=".35"
            strokeWidth="2"
          />
          {/* flour dusting on the board */}
          {scatter("flour", 40, 145, 0).map((p) => (
            <circle
              key={p.i}
              cx={p.x}
              cy={p.y}
              r={0.6 + p.v}
              fill="#FFF8E8"
              opacity=".35"
            />
          ))}
        </>
      )}

      <g
        style={{
          transform: `scale(${scale})`,
          transformOrigin: "150px 150px",
          transition: "transform .45s cubic-bezier(.3,1.3,.5,1)",
        }}
      >
        <circle
          cx={C}
          cy={C + 5}
          r={PIZZA_R}
          fill="#000"
          opacity=".35"
          filter={`url(#shadow-${uid})`}
        />

        {/* dough */}
        <circle
          cx={C}
          cy={C}
          r={PIZZA_R}
          fill={d.crust}
          style={{ transition: "fill .3s" }}
          filter={`url(#wobble-${uid})`}
        />
        <circle cx={C} cy={C} r={PIZZA_R} fill={`url(#rim-${uid})`} />
        {/* air bubbles in the crust */}
        {scatter(`bubbles-${dough}`, 16, 1).map((p, k) => {
          const a = (k / 16) * Math.PI * 2 + p.v;
          const rr = inner + d.rim * (0.4 + p.v * 0.3);
          return (
            <g
              key={k}
              transform={`translate(${C + rr * Math.cos(a)} ${C + rr * Math.sin(a)}) rotate(${(a * 180) / Math.PI + 90})`}
            >
              <ellipse
                rx={2.5 + p.v * 3}
                ry={1.6 + p.v * 1.5}
                fill="#FFF3D2"
                opacity=".35"
              />
              {(d.charred || p.v > 0.75) && (
                <ellipse
                  cx="1"
                  cy="-.6"
                  rx={1.2 + p.v}
                  ry=".9"
                  fill="#3A1F0A"
                  opacity=".55"
                />
              )}
            </g>
          );
        })}

        {/* sauce */}
        {s.color && (
          <g filter={`url(#wobble-${uid})`}>
            <circle
              cx={C}
              cy={C}
              r={inner}
              fill={s.color}
              style={{ transition: "fill .3s" }}
            />
            <circle
              cx={C}
              cy={C}
              r={inner}
              fill={sauce === "white" ? "#B98A4A" : "#2a0800"}
              opacity={sauce === "white" ? 0.16 : 0.22}
              filter={`url(#mottle-${uid})`}
            />
            <circle cx={C} cy={C} r={inner} fill={`url(#sauce-edge-${uid})`} />
          </g>
        )}

        {/* cheese */}
        {ch.color && (
          <g key={cheese} className={anim} clipPath={`url(#inner-${uid})`}>
            {cheese === "buffalo" ? (
              scatter("buffalo", 8, inner - 24, 44).map((p) => (
                <g key={p.i} filter={`url(#wobble-${uid})`}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={17 + p.v * 5}
                    fill={`url(#buffalo-${uid})`}
                  />
                </g>
              ))
            ) : (
              <>
                {/* a soft darker copy underneath gives the melted cheese some depth */}
                <g
                  filter={`url(#goo-${uid})`}
                  opacity=".45"
                  transform="translate(0 1.8)"
                >
                  {cheesePts.map((p) => (
                    <circle
                      key={p.i}
                      cx={p.x}
                      cy={p.y}
                      r={12.5 + p.v * 9}
                      fill="#A8803F"
                    />
                  ))}
                </g>
                <g filter={`url(#goo-${uid})`}>
                  {cheesePts.map((p) => (
                    <circle
                      key={p.i}
                      cx={p.x}
                      cy={p.y}
                      r={12 + p.v * 9}
                      fill={ch.color}
                    />
                  ))}
                </g>
              </>
            )}
            {/* golden spots + shine on the melted cheese */}
            {scatter(`browned-${cheese}`, 12, inner - 20, 22).map((p) => (
              <g key={`b${p.i}`}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={2.5 + p.v * 3}
                  fill="#C98B3A"
                  opacity={0.18 + bake * 0.25}
                />
                <ellipse
                  cx={p.x + 6}
                  cy={p.y - 5}
                  rx="3.5"
                  ry="1.6"
                  fill="#fff"
                  opacity=".35"
                  transform={`rotate(-30 ${p.x + 6} ${p.y - 5})`}
                />
              </g>
            ))}
          </g>
        )}

        {/* toppings */}
        {toppings.map((id) => {
          const tp = TOPPING_BY_ID[id];
          if (!tp) return null;
          if (tp.shape === "drizzle")
            return (
              <g key={id} className={anim}>
                <Drizzle id={id} color={tp.color} r={inner} />
              </g>
            );
          const [n, gap] = LAYOUT[id] ?? [10, 24];
          return (
            <g
              key={id}
              className={anim}
              filter={id === "oregano" ? undefined : `url(#drop-${uid})`}
            >
              {scatter(id, n, inner - 13, gap).map((p) => (
                <g
                  key={p.i}
                  transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.rot.toFixed(0)})`}
                >
                  <Piece
                    id={id}
                    shape={tp.shape}
                    color={tp.color}
                    accent={tp.accent}
                    p={p}
                  />
                </g>
              ))}
            </g>
          );
        })}

        {/* oven: golden-brown cheese and leopard spots on the crust */}
        {bake > 0 && (
          <g style={{ transition: "opacity .8s" }}>
            <circle
              cx={C}
              cy={C}
              r={PIZZA_R}
              fill={`url(#bake-${uid})`}
              opacity={Math.min(1, bake) * 0.75}
            />
            {scatter("leopard", 30, 1)
              .slice(0, Math.round(Math.min(1, bake) * 30))
              .map((p, k) => {
                const a = (k / 30) * Math.PI * 2 + p.rot / 50;
                const rr = PIZZA_R - d.rim / 2 + Math.sin(k * 5) * (d.rim / 3);
                return (
                  <circle
                    key={k}
                    cx={C + rr * Math.cos(a)}
                    cy={C + rr * Math.sin(a)}
                    r={1.6 + (k % 3)}
                    fill="#2E1606"
                    opacity=".6"
                  />
                );
              })}
          </g>
        )}

        {/* slice cuts */}
        <g strokeLinecap="round">
          {[0, 45, 90, 135].map((deg) => {
            const a = (deg * Math.PI) / 180;
            const x1 = C - (PIZZA_R - 4) * Math.cos(a);
            const y1 = C - (PIZZA_R - 4) * Math.sin(a);
            const x2 = C + (PIZZA_R - 4) * Math.cos(a);
            const y2 = C + (PIZZA_R - 4) * Math.sin(a);
            return (
              <g key={deg}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#3A1F0A"
                  strokeOpacity=".16"
                  strokeWidth="1.6"
                />
                <line
                  x1={x1 + 0.8}
                  y1={y1 + 0.8}
                  x2={x2 + 0.8}
                  y2={y2 + 0.8}
                  stroke="#fff"
                  strokeOpacity=".12"
                  strokeWidth=".8"
                />
              </g>
            );
          })}
        </g>
      </g>
    </svg>
  );
}

export default memo(PizzaCanvas);
