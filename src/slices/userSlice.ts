import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface User {
  _id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  websites?: any[];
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
  onboardingCompleted?: boolean;
  showCookiePopup?: boolean;
  cookieContent?: string;
  createdAt: string;
  updatedAt: string;
  subscription: any;
  authProvider?: "form" | "google" | "form+google";
  googleId?: string;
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
    updateUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
  }

});

export const { setUser, clearUser, updateUser } = userSlice.actions;
export default userSlice.reducer;



