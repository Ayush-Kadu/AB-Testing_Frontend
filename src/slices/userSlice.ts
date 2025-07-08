import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface User {
  _id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  websites?: string[];
  email: string;
  mobileNumber: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  country?: string;
  pinCode?: number;
  role: string;
  logoutTime: number;
  createdAt: string;
  updatedAt: string;
  subscription: any;
}

interface UserState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

// Initial state
const initialState: UserState = {
  user: null,
  loading: false,
  error: null,
};



const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    clearUser: (state) => {
      state.user = null;
      state.loading = false;
      state.error = null;
    },
  }

});

export const { setUser, clearUser } = userSlice.actions;
export default userSlice.reducer;



