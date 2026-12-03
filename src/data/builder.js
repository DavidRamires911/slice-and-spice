// Options for the "build your own pizza" feature. Colors and shapes drive the SVG preview.

export const BUILDER_SIZES = [
  { id: "S", cm: 25, price: 7, scale: 0.8 },
  { id: "M", cm: 30, price: 9, scale: 0.9 },
  { id: "L", cm: 35, price: 11.5, scale: 1 },
];

export const DOUGHS = [
  { id: "classic", price: 0, crust: "#E2B36B", rim: 20 },
  { id: "thin", price: 0, crust: "#E9C68C", rim: 11 },
  { id: "sourdough", price: 1.5, crust: "#D99E57", rim: 24, charred: true },
  { id: "wholegrain", price: 0.5, crust: "#B98955", rim: 20 },
  { id: "glutenfree", price: 2, crust: "#E8CB93", rim: 16 },
];

export const SAUCES = [
  { id: "tomato", price: 0, color: "#C5371F" },
  { id: "spicy_tomato", price: 0, color: "#A3260F" },
  { id: "white", price: 0, color: "#F2E7CC" },
  { id: "pesto", price: 1, color: "#5E7E2D" },
  { id: "bbq", price: 0.5, color: "#6A2A15" },
  { id: "none", price: 0, color: null },
];

export const CHEESES = [
  { id: "mozzarella", price: 0, color: "#FBF2D6" },
  { id: "buffalo", price: 2, color: "#FFFDF4" },
  { id: "vegan", price: 1.5, color: "#F6E3A6" },
  { id: "none", price: 0, color: null },
];

// shape: how each piece is drawn on the pizza (see PizzaCanvas)
export const TOPPINGS = [
  { id: "pepperoni", group: "meat", price: 1.5, shape: "disc", color: "#B3361F", accent: "#7E2010" },
  { id: "spicy_salami", group: "meat", price: 1.5, shape: "disc", color: "#8F2418", accent: "#F1C8A8" },
  { id: "chourico", group: "meat", price: 1.75, shape: "disc", color: "#7C2316", accent: "#E9B78F" },
  { id: "prosciutto", group: "meat", price: 2.5, shape: "ribbon", color: "#D98A80", accent: "#F4D3C8" },
  { id: "ham", group: "meat", price: 1.5, shape: "square", color: "#EFA49A", accent: "#F7C6BE" },
  { id: "bacon", group: "meat", price: 1.75, shape: "strip", color: "#A44A30", accent: "#E8B49A" },
  { id: "chicken", group: "meat", price: 2, shape: "blob", color: "#E2BB84", accent: "#C9955A" },
  { id: "tuna", group: "meat", price: 2, shape: "blob", color: "#CDA58A", accent: "#A67D63" },
  { id: "mushrooms", group: "veg", price: 1.25, shape: "mushroom", color: "#D8C4A2", accent: "#8E7352" },
  { id: "peppers", group: "veg", price: 1, shape: "strip", color: "#3E8A2E", accent: "#D6372A" },
  { id: "red_onion", group: "veg", price: 0.75, shape: "ring", color: "#9B4F8F", accent: "#E6C6DF" },
  { id: "olives", group: "veg", price: 1, shape: "olive", color: "#2B2622", accent: "#4A403A" },
  { id: "cherry_tomato", group: "veg", price: 1.25, shape: "half", color: "#E23D28", accent: "#F7A08F" },
  { id: "spinach", group: "veg", price: 1, shape: "leaf", color: "#2F6B2F", accent: "#4E8C3E" },
  { id: "arugula", group: "veg", price: 1, shape: "leaf", color: "#4A8A2A", accent: "#6FA94A" },
  { id: "corn", group: "veg", price: 0.75, shape: "dots", color: "#F2C230", accent: "#D9A41C" },
  { id: "artichoke", group: "veg", price: 1.5, shape: "blob", color: "#A3AD62", accent: "#7B8740" },
  { id: "chili", group: "veg", price: 0.5, shape: "sliver", color: "#D8261C", accent: "#F27B5E" },
  { id: "pineapple", group: "veg", price: 1.25, shape: "square", color: "#F5D35A", accent: "#E8B934" },
  { id: "figs", group: "veg", price: 2, shape: "half", color: "#6E2A4B", accent: "#E7A6A1" },
  { id: "basil", group: "finish", price: 0.5, shape: "leaf", color: "#3F8F3A", accent: "#62B04F" },
  { id: "gorgonzola", group: "finish", price: 1.75, shape: "blob", color: "#EDE7D3", accent: "#7D8FA3" },
  { id: "goat_cheese", group: "finish", price: 1.75, shape: "blob", color: "#FAF7EC", accent: "#E8E0C9" },
  { id: "parmesan", group: "finish", price: 1.25, shape: "shaving", color: "#F1E2B5", accent: "#E2CC8C" },
  { id: "pine_nuts", group: "finish", price: 1.25, shape: "dots", color: "#EFDDB0", accent: "#D8C08A" },
  { id: "oregano", group: "finish", price: 0, shape: "dots", color: "#5A6B2E", accent: "#3E4A1E" },
  { id: "honey", group: "finish", price: 1, shape: "drizzle", color: "#E0A526", accent: "#E0A526" },
  { id: "truffle", group: "finish", price: 2.5, shape: "drizzle", color: "#6B5A2A", accent: "#6B5A2A" },
];

export const TOPPING_GROUPS = ["meat", "veg", "finish"];
export const MAX_TOPPINGS = 8;

export const DEFAULT_PIZZA = {
  size: "M",
  dough: "classic",
  sauce: "tomato",
  cheese: "mozzarella",
  toppings: ["basil"],
};

const byId = (list) => Object.fromEntries(list.map((o) => [o.id, o]));
export const SIZE_BY_ID = byId(BUILDER_SIZES);
export const DOUGH_BY_ID = byId(DOUGHS);
export const SAUCE_BY_ID = byId(SAUCES);
export const CHEESE_BY_ID = byId(CHEESES);
export const TOPPING_BY_ID = byId(TOPPINGS);

export function customPizzaPrice({ size, dough, sauce, cheese, toppings }) {
  const total =
    SIZE_BY_ID[size].price +
    DOUGH_BY_ID[dough].price +
    SAUCE_BY_ID[sauce].price +
    CHEESE_BY_ID[cheese].price +
    toppings.reduce((sum, id) => sum + TOPPING_BY_ID[id].price, 0);
  return Math.round(total * 100) / 100;
}

// Builder config for any cart line, so menu pizzas can be drawn too:
// custom creations carry their own; menu pizzas are rebuilt from their ingredients.
export function configForItem(item) {
  if (item.custom) return item.custom;
  const keys = item.ingredients ?? [];
  return {
    size: "L",
    dough: "classic",
    sauce: keys.find((k) => SAUCE_BY_ID[k]) ?? "none",
    cheese: keys.find((k) => CHEESE_BY_ID[k]) ?? "none",
    toppings: keys.filter((k) => TOPPING_BY_ID[k]).slice(0, MAX_TOPPINGS),
  };
}

// Compact, URL-safe code for sharing a creation: /build?p=<code>
export function encodePizza(pizza, name = "") {
  const json = JSON.stringify({ ...pizza, name: name.slice(0, 40) });
  return btoa(unescape(encodeURIComponent(json)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

// Returns { pizza, name } or null if the code is broken or uses unknown options.
export function decodePizza(code) {
  try {
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const raw = JSON.parse(decodeURIComponent(escape(atob(b64))));
    const toppings = Array.isArray(raw.toppings)
      ? [...new Set(raw.toppings)].filter((id) => TOPPING_BY_ID[id]).slice(0, MAX_TOPPINGS)
      : [];
    if (!SIZE_BY_ID[raw.size] || !DOUGH_BY_ID[raw.dough] || !SAUCE_BY_ID[raw.sauce] || !CHEESE_BY_ID[raw.cheese])
      return null;
    return {
      pizza: { size: raw.size, dough: raw.dough, sauce: raw.sauce, cheese: raw.cheese, toppings },
      name: typeof raw.name === "string" ? raw.name.slice(0, 40) : "",
    };
  } catch {
    return null;
  }
}

// Ingredient keys (see data/ingredients.js) describing a custom pizza.
export function customPizzaIngredients({ sauce, cheese, toppings }) {
  return [
    ...(sauce !== "none" ? [sauce] : []),
    ...(cheese !== "none" ? [cheese] : []),
    ...toppings,
  ];
}
