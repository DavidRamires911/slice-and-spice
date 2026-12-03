import { Link } from "react-router-dom";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 " +
  "focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[.97]";

const variants = {
  primary:
    "bg-terra-500 text-cream-50 shadow-[0_6px_16px_-6px_rgba(169,68,36,.7)] hover:bg-terra-600 focus-visible:ring-terra-400/40 px-6 py-3 text-sm md:text-base",
  dark: "bg-char-800 text-cream-50 hover:bg-char-900 focus-visible:ring-char-600/40 px-6 py-3 text-sm md:text-base",
  secondary:
    "border-2 border-char-800/15 bg-transparent text-char-800 hover:border-char-800/40 hover:bg-cream-200/60 focus-visible:ring-char-600/20 px-5 py-2.5 text-sm",
  light:
    "bg-cream-50 text-char-900 hover:bg-white focus-visible:ring-cream-50/40 px-6 py-3 text-sm md:text-base",
  small:
    "bg-terra-500 text-cream-50 hover:bg-terra-600 focus-visible:ring-terra-400/40 px-4 py-2 text-xs uppercase tracking-wider",
  ghost:
    "px-3 py-1.5 text-sm text-char-600 hover:bg-cream-200/70 hover:text-char-900 focus-visible:ring-char-600/20",
  round:
    "h-8 w-8 border border-cream-300 bg-cream-50 text-char-800 hover:border-terra-400 hover:text-terra-600 focus-visible:ring-terra-400/30 text-base",
};

function Button({
  children,
  disabled,
  to,
  variant = "primary",
  type = "submit",
  onClick,
  className = "",
  ...rest
}) {
  const cls = `${base} ${variants[variant]} ${className}`;

  if (to)
    return (
      <Link to={to} className={cls} {...rest}>
        {children}
      </Link>
    );

  return (
    <button
      type={onClick && type === "submit" ? "button" : type}
      onClick={onClick}
      disabled={disabled}
      className={cls}
      {...rest}
    >
      {children}
    </button>
  );
}

export default Button;
