// Photos: Unsplash (https://unsplash.com), served from their CDN.
const img = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=70`;

export const IMAGES = {
  hero: img("1579751626657-72bc17010498"),
  board: img("1513104890138-7c749659a591"),
  share: img("1571407970349-bc81e7e96d47"),
  slice: img("1600028068383-ea11a7a101f3"),
  cheese: img("1541745537411-b8046dc6d66c"),
  chef: img("1572552635104-daf938e0aa1f"),
};

export const CATEGORIES = ["all", "classic", "veggie", "spicy", "gourmet"];

// Price for size M. S is 2€ less, L is 3€ more (see SIZE_DELTA).
export const SIZE_DELTA = { S: -2, M: 0, L: 3 };
export const SIZE_CM = { S: 25, M: 30, L: 35 };

export const PIZZAS = [
  {
    id: "margherita",
    name: "Margherita",
    price: 9.5,
    tags: ["classic", "veggie"],
    ingredients: ["tomato", "mozzarella", "basil", "olive_oil"],
    image: img("1574071318508-1cdbab80d002"),
  },
  {
    id: "bufala",
    name: "Bufala DOP",
    price: 12.5,
    tags: ["classic", "veggie"],
    ingredients: ["tomato", "buffalo", "cherry_tomato", "basil", "olive_oil"],
    image: img("1604068549290-dea0e4a305ca"),
  },
  {
    id: "pepperoni",
    name: "Pepperoni",
    price: 11,
    tags: ["classic"],
    ingredients: ["tomato", "mozzarella", "pepperoni", "oregano"],
    image: img("1628840042765-356cda07504e"),
  },
  {
    id: "diavola",
    name: "Diavola",
    price: 12,
    tags: ["spicy"],
    ingredients: ["spicy_tomato", "mozzarella", "spicy_salami", "chili", "oregano"],
    image: img("1601924582970-9238bcb495d9"),
  },
  {
    id: "algarvia",
    name: "Algarvia",
    price: 13.5,
    tags: ["gourmet", "spicy"],
    house: true,
    ingredients: ["tomato", "mozzarella", "chourico", "peppers", "red_onion", "olives"],
    image: img("1458642849426-cfb724f15ef7"),
  },
  {
    id: "olhanense",
    name: "Olhanense",
    price: 13.5,
    tags: ["gourmet"],
    house: true,
    ingredients: ["tomato", "mozzarella", "tuna", "red_onion", "cherry_tomato", "oregano"],
    image: img("1588315029754-2dd089d39a1a"),
  },
  {
    id: "quattro",
    name: "Quattro Formaggi",
    price: 13,
    tags: ["classic", "veggie"],
    ingredients: ["white", "mozzarella", "gorgonzola", "parmesan", "goat_cheese"],
    image: img("1620374645498-af6bd681a0bd"),
  },
  {
    id: "funghi",
    name: "Funghi Rústica",
    price: 11.5,
    tags: ["veggie"],
    ingredients: ["tomato", "mozzarella", "mushrooms", "cherry_tomato", "garlic"],
    image: img("1590947132387-155cc02f3212"),
  },
  {
    id: "crudo",
    name: "Crudo & Rúcula",
    price: 14.5,
    tags: ["gourmet"],
    ingredients: ["tomato", "mozzarella", "prosciutto", "arugula", "parmesan"],
    image: img("1528137871618-79d2761e3fd5"),
  },
  {
    id: "capricciosa",
    name: "Capricciosa",
    price: 13,
    tags: ["classic"],
    ingredients: ["tomato", "mozzarella", "ham", "mushrooms", "artichoke", "olives"],
    image: img("1593246049226-ded77bf90326"),
  },
  {
    id: "hot-honey",
    name: "Hot Honey",
    price: 14,
    tags: ["spicy", "gourmet"],
    ingredients: ["tomato", "mozzarella", "pepperoni", "honey", "chili"],
    image: img("1506354666786-959d6d497f1a"),
  },
  {
    id: "ortolana",
    name: "Ortolana",
    price: 12,
    tags: ["veggie"],
    ingredients: ["tomato", "mozzarella", "peppers", "olives", "red_onion", "mushrooms"],
    image: img("1552539618-7eec9b4d1796"),
  },
  {
    id: "spinaci",
    name: "Spinaci & Ricotta",
    price: 12.5,
    tags: ["veggie"],
    ingredients: ["white", "mozzarella", "spinach", "ricotta", "garlic"],
    image: img("1593560708920-61dd98c46a4e"),
  },
  {
    id: "bbq-chicken",
    name: "Frango BBQ",
    price: 13.5,
    tags: ["gourmet"],
    ingredients: ["bbq", "mozzarella", "chicken", "red_onion", "corn"],
    image: img("1565299624946-b28f40a0ae38"),
  },
  {
    id: "tartufo",
    name: "Tartufo Nero",
    price: 15.5,
    tags: ["gourmet", "veggie"],
    ingredients: ["white", "mozzarella", "mushrooms", "truffle", "parmesan", "arugula"],
    image: img("1620374645310-f9d97e733268"),
  },
  {
    id: "pesto",
    name: "Pesto Genovese",
    price: 12.5,
    tags: ["veggie"],
    ingredients: ["pesto", "mozzarella", "cherry_tomato", "pine_nuts"],
    image: img("1598023696416-0193a0bcd302"),
  },
  {
    id: "rustica",
    name: "Rústica",
    price: 12.5,
    tags: ["classic"],
    ingredients: ["tomato", "mozzarella", "bacon", "olives", "peppers", "corn"],
    image: img("1590534247854-e97d5e3feef6"),
  },
  {
    id: "caprese",
    name: "Caprese",
    price: 11.5,
    tags: ["veggie"],
    ingredients: ["tomato", "buffalo", "cherry_tomato", "basil", "pesto"],
    image: img("1585238342024-78d387f4a707"),
  },
  {
    id: "bianca",
    name: "Bianca Carciofi",
    price: 13,
    tags: ["veggie", "gourmet"],
    soldOut: true,
    ingredients: ["white", "mozzarella", "artichoke", "spinach", "garlic"],
    image: img("1555072956-7758afb20e8f"),
  },
];

export const PIZZA_OF_THE_DAY_DISCOUNT = 0.15;

// A different pizza each day, picked from the ones that aren't sold out.
export function getPizzaOfTheDay(date = new Date()) {
  const available = PIZZAS.filter((p) => !p.soldOut);
  const dayNumber = Math.floor(
    (date.getTime() - date.getTimezoneOffset() * 60000) / 86400000,
  );
  return available[dayNumber % available.length];
}

export function priceFor(pizza, size = "M") {
  const base = pizza.price + SIZE_DELTA[size];
  const isSpecial = getPizzaOfTheDay().id === pizza.id;
  const price = isSpecial ? base * (1 - PIZZA_OF_THE_DAY_DISCOUNT) : base;
  return Math.round(price * 100) / 100;
}
