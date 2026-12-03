// A little spinning pizza, used as loading indicator.
function PizzaSpinner({ size = 40, className = "" }) {
  const slices = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`animate-spin-slow ${className}`}
      role="img"
      aria-label="Loading"
    >
      <circle cx="50" cy="50" r="46" fill="#DDA65A" />
      <circle cx="50" cy="50" r="38" fill="#C5371F" />
      <circle cx="50" cy="50" r="34" fill="#FBF2D6" opacity=".9" />
      {slices.map((deg) => (
        <line
          key={deg}
          x1="50"
          y1="50"
          x2={50 + 46 * Math.cos((deg * Math.PI) / 180)}
          y2={50 + 46 * Math.sin((deg * Math.PI) / 180)}
          stroke="#B98955"
          strokeWidth="1.5"
        />
      ))}
      {[
        [38, 34],
        [63, 40],
        [45, 62],
        [66, 64],
        [30, 52],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="5.5" fill="#B3361F" />
      ))}
    </svg>
  );
}

export default PizzaSpinner;
