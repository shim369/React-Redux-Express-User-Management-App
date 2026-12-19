import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Session, User } from "../../types/user";

export interface AuthState {
  /** "checking" until the API has told whether the session cookie is still valid. */
  status: "checking" | "authenticated" | "guest";
  user: User | null;
  expiresAt: string | null;
}

const initialState: AuthState = {
  status: "checking",
  user: null,
  expiresAt: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action: PayloadAction<Session>) => {
      state.status = "authenticated";
      state.user = action.payload.user;
      state.expiresAt = action.payload.expiresAt;
    },
    logout: (state) => {
      state.status = "guest";
      state.user = null;
      state.expiresAt = null;
    },
    updateCurrentUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
  },
});

export const { login, logout, updateCurrentUser } = authSlice.actions;
export default authSlice.reducer;
