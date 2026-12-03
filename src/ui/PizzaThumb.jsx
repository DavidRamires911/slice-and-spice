import PizzaCanvas from "../features/builder/PizzaCanvas";

// Photo for menu pizzas, live SVG for custom creations.
function PizzaThumb({ item, className = "h-16 w-16" }) {
  if (item.custom)
    return (
      <div className={`${className} shrink-0`}>
        <PizzaCanvas {...item.custom} size="L" animate={false} className="h-full w-full" />
      </div>
    );

  return (
    <img
      src={item.image}
      alt={item.name}
      loading="lazy"
      className={`photo ${className} shrink-0 rounded-full object-cover shadow-md ring-2 ring-cream-50`}
    />
  );
}

export default PizzaThumb;
