import { createSlice } from "@reduxjs/toolkit";
import { getItem, removeItem, setItem } from "../../../core/localStorage/localStorage";

const initialState = {
  token: getItem("token") || null,
  userId: getItem("userId") || null,
  profileImage: getItem("profileImage") || null,
};


const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setSession: (state, { payload }) => {
      state.token = payload.token;
      state.userId = payload.id ?? null;
      state.profileImage = null;
      setItem("token", state.token);
      setItem("userId", state.userId);
      setItem("phoneNumber", payload.phoneNumber ?? null);
      ["profileImage", "activeTicketId", "active_payment_reserve_id"].forEach(removeItem);
    },
    setProfileImage: (state, action) => {
      state.profileImage = action.payload;
      setItem("profileImage", action.payload);
    },
    logout: (state) => {
      state.token = null;
      state.userId = null;
      state.profileImage = null;

      ["token", "userId", "phoneNumber", "profileImage", "activeTicketId", "active_payment_reserve_id","theme","language","hexora.podcasts.feedback.v1"].forEach(removeItem);
    },
  },
});

export const { setSession, setProfileImage, logout } = authSlice.actions;

export default authSlice.reducer;
