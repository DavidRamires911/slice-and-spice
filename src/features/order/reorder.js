import { PIZZAS, priceFor } from "../../data/menu";
import { customPizzaPrice } from "../../data/builder";
import { addItem } from "../cart/CartSlice";
import { round2 } from "../../utils/helpers";

// Puts an old order's pizzas back in the cart at today's prices.
// Pizzas that are now sold out (or no longer exist) are skipped.
export function reorder(order, dispatch) {
  let added = 0;
  for (const line of order.cart) {
    let unitPrice;
    if (line.custom) unitPrice = customPizzaPrice(line.custom);
    else {
      const pizza = PIZZAS.find((p) => p.id === line.pizzaId);
      if (!pizza || pizza.soldOut) continue;
      unitPrice = priceFor(pizza, line.size);
    }
    dispatch(
      addItem({
        ...line,
        unitPrice,
        totalPrice: round2(unitPrice * line.quantity),
      }),
    );
    added += line.quantity;
  }
  return added;
}
