// Every ingredient the menu and the pizza builder can mention, with PT/EN labels.
export const INGREDIENTS = {
  tomato: { pt: "molho de tomate San Marzano", en: "San Marzano tomato" },
  spicy_tomato: { pt: "tomate picante", en: "spicy tomato" },
  white: { pt: "base branca de natas", en: "white cream base" },
  bbq: { pt: "molho BBQ fumado", en: "smoky BBQ sauce" },
  pesto: { pt: "pesto de manjericão", en: "basil pesto" },
  mozzarella: { pt: "mozzarella fior di latte", en: "fior di latte mozzarella" },
  buffalo: { pt: "mozzarella de búfala", en: "buffalo mozzarella" },
  vegan: { pt: "queijo vegetal", en: "vegan cheese" },
  gorgonzola: { pt: "gorgonzola", en: "gorgonzola" },
  parmesan: { pt: "lascas de parmesão", en: "parmesan shavings" },
  goat_cheese: { pt: "queijo de cabra", en: "goat cheese" },
  ricotta: { pt: "ricotta", en: "ricotta" },
  basil: { pt: "manjericão fresco", en: "fresh basil" },
  olive_oil: { pt: "azeite algarvio", en: "Algarve olive oil" },
  oregano: { pt: "orégãos", en: "oregano" },
  garlic: { pt: "alho", en: "garlic" },
  pepperoni: { pt: "pepperoni", en: "pepperoni" },
  spicy_salami: { pt: "salame picante", en: "spicy salami" },
  prosciutto: { pt: "presunto", en: "prosciutto" },
  ham: { pt: "fiambre", en: "ham" },
  bacon: { pt: "bacon", en: "bacon" },
  chicken: { pt: "frango assado", en: "roast chicken" },
  chourico: { pt: "chouriço de porco preto", en: "black pork chouriço" },
  tuna: { pt: "atum de Olhão", en: "Olhão tuna" },
  mushrooms: { pt: "cogumelos", en: "mushrooms" },
  peppers: { pt: "pimentos", en: "peppers" },
  red_onion: { pt: "cebola roxa", en: "red onion" },
  olives: { pt: "azeitonas pretas", en: "black olives" },
  cherry_tomato: { pt: "tomate cherry", en: "cherry tomatoes" },
  spinach: { pt: "espinafres", en: "spinach" },
  arugula: { pt: "rúcula", en: "arugula" },
  corn: { pt: "milho", en: "corn" },
  artichoke: { pt: "alcachofra", en: "artichoke" },
  chili: { pt: "malagueta", en: "chili" },
  pineapple: { pt: "ananás", en: "pineapple" },
  figs: { pt: "figos do Algarve", en: "Algarve figs" },
  pine_nuts: { pt: "pinhões", en: "pine nuts" },
  truffle: { pt: "azeite de trufa", en: "truffle oil" },
  honey: { pt: "mel picante", en: "hot honey" },
};

export function ingredientLabel(key, lang) {
  return INGREDIENTS[key]?.[lang] ?? key;
}

export function ingredientList(keys = [], lang) {
  return keys.map((k) => ingredientLabel(k, lang)).join(", ");
}
