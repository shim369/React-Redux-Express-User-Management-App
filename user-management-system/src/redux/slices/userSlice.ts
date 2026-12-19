import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { User } from "../../types/user";
import { logout } from "./authSlice";

export interface UserState {
  profile: User | null;
  users: User[];
}

const initialState: UserState = {
  profile: null,
  users: [],
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setProfile: (state, action: PayloadAction<User | null>) => {
      state.profile = action.payload;
    },
    setUsers: (state, action: PayloadAction<User[]>) => {
      state.users = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Nothing about other people stays in memory after logging out.
    builder.addCase(logout, () => initialState);
  },
});

export const { setProfile, setUsers } = userSlice.actions;
export default userSlice.reducer;
