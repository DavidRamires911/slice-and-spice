import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./features/user/userSlice";
import cartReducer from "./features/cart/CartSlice";

const STORAGE_KEY = "ss-state";

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return undefined;
    return {
      cart: { cart: saved.cart ?? [] },
      user: {
        profile: { ...userReducer(undefined, { type: "" }).profile, ...saved.profile },
        orderIds: saved.orderIds ?? [],
      },
    };
  } catch {
    return undefined;
  }
}

const store = configureStore({
  reducer: {
    user: userReducer,
    cart: cartReducer,
  },
  preloadedState: loadState(),
});

// Cart, saved details and order history survive a page reload.
store.subscribe(() => {
  const { cart, user } = store.getState();
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      cart: cart.cart,
      profile: user.profile,
      orderIds: user.orderIds,
    }),
  );
});

export default store;
