import { createSlice } from "@reduxjs/toolkit";

// The customer's saved details (prefilled at checkout) and the ids of orders
// placed from this browser ("My orders").
const initialState = {
  profile: {
    name: "",
    phone: "",
    email: "",
    street: "",
    floor: "",
    postcode: "",
    city: "Olhão",
  },
  orderIds: [],
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    saveProfile(state, action) {
      state.profile = { ...state.profile, ...action.payload };
    },
    forgetProfile(state) {
      state.profile = initialState.profile;
    },
    addOrderId(state, action) {
      state.orderIds = [
        action.payload,
        ...state.orderIds.filter((id) => id !== action.payload),
      ].slice(0, 30);
    },
  },
});

export const { saveProfile, forgetProfile, addOrderId } = userSlice.actions;
export default userSlice.reducer;

export const getProfile = (state) => state.user.profile;
export const getFirstName = (state) => state.user.profile.name.split(" ")[0];
export const getOrderIds = (state) => state.user.orderIds;
