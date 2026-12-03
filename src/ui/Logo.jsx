import { Link } from "react-router-dom";
import { RESTAURANT } from "../data/restaurant";
import LogoMark from "./LogoMark";

function Logo({ light = true }) {
  return (
    <Link
      to="/"
      className="group flex items-center gap-2.5"
      aria-label="Slice & Spice"
    >
      <LogoMark className="h-10 w-10 shrink-0 drop-shadow-sm transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-105" />
      <span className="leading-none">
        <span
          className={`block font-serif text-xl font-bold tracking-tight ${light ? "text-cream-50" : "text-char-900"}`}
        >
          Slice <span className="italic text-terra-400">&amp;</span> Spice
        </span>
        <span
          className={`block font-hand text-sm ${light ? "text-cream-300" : "text-char-600"}`}
        >
          {RESTAURANT.city} · est. {RESTAURANT.since}
        </span>
      </span>
    </Link>
  );
}

export default Logo;
